# Red5Sorcery independent Windows performance monitor - v0.1 candidate
# Windows PowerShell 5.1, 64-bit. No changes to benchmark applications.
[CmdletBinding()]
param(
    [ValidateSet('IdleTest','Benchmark')][string]$Mode = 'IdleTest',
    [ValidatePattern('^[A-Za-z0-9_-]{1,80}$')][string]$Label = 'IDLE_TEST',
    [string]$OutputRoot = 'C:\DSBenchmark\Monitoring',
    [ValidateRange(30,3600)][int]$IdleSeconds = 60
)
$ErrorActionPreference = 'Stop'
if (-not [Environment]::Is64BitProcess) { throw 'Run 64-bit Windows PowerShell.' }
if (-not ('Red5MonitorV01' -as [type])) {
Add-Type -Language CSharp -TypeDefinition @'
using System;
using System.IO;
using System.Text;
using System.Globalization;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;

public sealed class Red5MonitorV01 : IDisposable {
    const uint MoreData=0x800007D2, Fmt=0x00009200; // DOUBLE | NOSCALE | NOCAP100
    [DllImport("pdh.dll", EntryPoint="PdhOpenQueryW", CharSet=CharSet.Unicode, ExactSpelling=true)]
    static extern uint Open(string source, UIntPtr user, out IntPtr query);
    [DllImport("pdh.dll", EntryPoint="PdhAddCounterW", CharSet=CharSet.Unicode, ExactSpelling=true)]
    static extern uint Add(IntPtr query, string path, UIntPtr user, out IntPtr counter);
    [DllImport("pdh.dll", EntryPoint="PdhCollectQueryDataWithTime", ExactSpelling=true)]
    static extern uint Collect(IntPtr query, out long filetime);
    [DllImport("pdh.dll", EntryPoint="PdhGetFormattedCounterArrayW", ExactSpelling=true)]
    static extern uint ArrayValue(IntPtr counter,uint format,ref uint size,out uint count,IntPtr buffer);
    [DllImport("pdh.dll", EntryPoint="PdhGetFormattedCounterValue", ExactSpelling=true)]
    static extern uint ScalarValue(IntPtr counter,uint format,IntPtr type,out Value value);
    [DllImport("pdh.dll", EntryPoint="PdhGetRawCounterArrayW", ExactSpelling=true)]
    static extern uint RawArray(IntPtr counter,ref uint size,out uint count,IntPtr buffer);
    [DllImport("pdh.dll", EntryPoint="PdhCloseQuery", ExactSpelling=true)]
    static extern uint Close(IntPtr query);
    [DllImport("psapi.dll", SetLastError=true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    static extern bool GetPerformanceInfo(ref PerfInfo info,uint size);
    [StructLayout(LayoutKind.Sequential)] struct Value { public uint Status; public double Data; }
    [StructLayout(LayoutKind.Sequential)] struct Item { public IntPtr Name; public Value Data; }
    [StructLayout(LayoutKind.Sequential)] struct RawValue {
        public uint Status, TimeLow, TimeHigh;
        public long First, Second;
        public uint Multi;
    }
    [StructLayout(LayoutKind.Sequential)] struct RawItem { public IntPtr Name; public RawValue Data; }
    [StructLayout(LayoutKind.Sequential)] struct PerfInfo {
        public uint Size;
        public UIntPtr CommitTotal, CommitLimit, CommitPeak, PhysicalTotal, PhysicalAvailable,
            SystemCache, KernelTotal, KernelPaged, KernelNonpaged, PageSize;
        public uint HandleCount, ProcessCount, ThreadCount;
    }
    static readonly CultureInfo Inv=CultureInfo.InvariantCulture;
    static readonly string[] ProcessFields={"Process ID","Creating Process ID","Elapsed Time","Working Set","Working Set - Private","Private Bytes","Working Set Peak","% Processor Time","IO Read Bytes/sec","IO Write Bytes/sec","Page Faults/sec"};
    static readonly string[] DiskFields={"Disk Read Bytes/sec","Disk Write Bytes/sec","Disk Reads/sec","Disk Writes/sec","Avg. Disk sec/Read","Avg. Disk sec/Write","Avg. Disk Queue Length","Current Disk Queue Length","% Idle Time"};
    static readonly string[] MemoryFields={"Available Bytes","Committed Bytes","Commit Limit","Cache Bytes","System Cache Resident Bytes","Pages Input/sec","Pages Output/sec","Page Reads/sec","Page Writes/sec","Modified Page List Bytes","Standby Cache Reserve Bytes","Standby Cache Normal Priority Bytes","Standby Cache Core Bytes","Free & Zero Page List Bytes"};
    static readonly string[] CpuFields={"% Processor Time","% User Time","% Privileged Time","% Processor Utility","Processor Frequency","Actual Frequency","% Performance Limit"};
    readonly Dictionary<string,IntPtr> handles=new Dictionary<string,IntPtr>();
    IntPtr query,buffer; uint capacity;
    StreamWriter issues;
    int sample; string utc="";
    static bool Valid(uint s){return s==0 || s==1;}
    static bool Finite(double d){return !Double.IsNaN(d) && !Double.IsInfinity(d);}
    static string F(double d){return Finite(d)?d.ToString("R",Inv):"";}
    static string S(object x){return x==null?"":Convert.ToString(x,Inv);}
    static string Csv(string s){return s.IndexOfAny(new char[]{',','"','\r','\n'})>=0?"\""+s.Replace("\"","\"\"")+"\"":s;}
    static void Row(StreamWriter w,params string[] cells){for(int i=0;i<cells.Length;i++){if(i>0)w.Write(',');w.Write(Csv(cells[i]??""));}w.WriteLine();}
    static void Check(uint s,string op){if(s!=0)throw new InvalidOperationException(op+": 0x"+s.ToString("X8"));}
    static string Utc(){return DateTime.UtcNow.ToString("o",Inv);}
    static StreamWriter Writer(string folder,string name,string header){var w=new StreamWriter(Path.Combine(folder,name),false,new UTF8Encoding(false),65536);w.WriteLine(header);return w;}
    void Issue(string counter,string instance,uint status,string reason){Row(issues,S(sample),utc,counter,instance,"0x"+status.ToString("X8"),reason);}
    void Register(string prefix,string[] fields){foreach(string field in fields){string path=prefix+field;IntPtr h;Check(Add(query,path,UIntPtr.Zero,out h),"Add "+path);handles.Add(path,h);}}
    void Ensure(uint n){if(n<=capacity)return;uint target=Math.Max(n,capacity*2);if(target>64*1024*1024)throw new InvalidOperationException("Unexpected PDH buffer size");if(buffer!=IntPtr.Zero)Marshal.FreeHGlobal(buffer);buffer=IntPtr.Zero;capacity=0;buffer=Marshal.AllocHGlobal((int)target);capacity=target;}
    Dictionary<string,double> Values(string path){
        var result=new Dictionary<string,double>(StringComparer.OrdinalIgnoreCase);
        for(int attempt=0;attempt<4;attempt++){
            uint size=capacity,count=0;uint status=ArrayValue(handles[path],Fmt,ref size,out count,buffer);
            if(status==MoreData){Ensure(size);continue;}
            if(status!=0){Issue(path,"",status,"array retrieval failed");return result;}
            int stride=Marshal.SizeOf(typeof(Item));
            for(int i=0;i<count;i++){
                Item v=(Item)Marshal.PtrToStructure(IntPtr.Add(buffer,i*stride),typeof(Item));
                string name=Marshal.PtrToStringUni(v.Name)??"";
                if(!Valid(v.Data.Status)||!Finite(v.Data.Data)){Issue(path,name,v.Data.Status,"invalid instance value");continue;}
                if(result.ContainsKey(name)){result[name]=Double.NaN;Issue(path,name,0,"duplicate instance name");}else result.Add(name,v.Data.Data);
            }return result;
        }Issue(path,"",MoreData,"buffer retries exhausted");return result;
    }
    Dictionary<string,long> Starts(string path){
        var result=new Dictionary<string,long>(StringComparer.OrdinalIgnoreCase);
        for(int attempt=0;attempt<4;attempt++){
            uint size=capacity,count=0;uint status=RawArray(handles[path],ref size,out count,buffer);
            if(status==MoreData){Ensure(size);continue;}
            if(status!=0){Issue(path,"",status,"raw elapsed retrieval failed");return result;}
            int stride=Marshal.SizeOf(typeof(RawItem));
            for(int i=0;i<count;i++){
                RawItem v=(RawItem)Marshal.PtrToStructure(IntPtr.Add(buffer,i*stride),typeof(RawItem));
                string name=Marshal.PtrToStringUni(v.Name)??"";
                if(!Valid(v.Data.Status)){Issue(path,name,v.Data.Status,"invalid raw elapsed value");continue;}
                if(result.ContainsKey(name)){result[name]=0;Issue(path,name,0,"duplicate raw instance name");}else result.Add(name,v.Data.First);
            }return result;
        }Issue(path,"",MoreData,"raw buffer retries exhausted");return result;
    }
    double Scalar(string path){Value v;uint s=ScalarValue(handles[path],Fmt,IntPtr.Zero,out v);if(s==0&&Valid(v.Status)&&Finite(v.Data))return v.Data;Issue(path,"",s==0?v.Status:s,"invalid scalar");return Double.NaN;}
    static double Get(Dictionary<string,double> d,string name){double value;return d.TryGetValue(name,out value)?value:Double.NaN;}
    static string Header(string prefix,string[] fields){return prefix+","+String.Join(",",fields);}
    static string NameFromInstance(string instance,int pid){string suffix=pid.ToString(Inv);foreach(string sep in new string[]{"_",":","#","-"," "})if(instance.EndsWith(sep+suffix,StringComparison.OrdinalIgnoreCase))return instance.Substring(0,instance.Length-sep.Length-suffix.Length);return "";}
    sealed class Identity{public string Name,StartUtc;}
    static Identity Identify(string instance,int pid){var id=new Identity{Name=NameFromInstance(instance,pid),StartUtc=""};try{using(var p=Process.GetProcessById(pid)){id.Name=p.ProcessName;id.StartUtc=p.StartTime.ToUniversalTime().ToString("o",Inv);}}catch{}return id;}
    sealed class Group{
        public int Count;public int[] ValidCounts=new int[5];public double[] Sums=new double[5];
        public void Add(double[] values){Count++;for(int i=0;i<values.Length;i++)if(Finite(values[i])){ValidCounts[i]++;Sums[i]+=values[i];}}
        public string[] Cells(){var a=new List<string>();a.Add(S(Count));for(int i=0;i<5;i++){a.Add(ValidCounts[i]==Count?F(Sums[i]):"");a.Add(S(ValidCounts[i]));}return a.ToArray();}
    }
    static string Classify(string name,int pid,int monitor){if(pid==monitor)return "monitor";if(String.Equals(name,"msedge",StringComparison.OrdinalIgnoreCase))return "edge";if(String.Equals(name,"python",StringComparison.OrdinalIgnoreCase)||String.Equals(name,"python3",StringComparison.OrdinalIgnoreCase)||String.Equals(name,"py",StringComparison.OrdinalIgnoreCase)||String.Equals(name,"python3.14",StringComparison.OrdinalIgnoreCase))return "python_candidates";if(String.Equals(name,"duckdb",StringComparison.OrdinalIgnoreCase))return "duckdb_candidates";return "other";}
    static void WriteCombined(StreamWriter w,string[] prefix,string[] values){string[] row=new string[prefix.Length+values.Length];System.Array.Copy(prefix,row,prefix.Length);System.Array.Copy(values,0,row,prefix.Length,values.Length);Row(w,row);}
    public void Dispose(){if(query!=IntPtr.Zero){Close(query);query=IntPtr.Zero;}if(buffer!=IntPtr.Zero){Marshal.FreeHGlobal(buffer);buffer=IntPtr.Zero;capacity=0;}}
    public void Run(string folder,bool idle,int idleSeconds,int monitor,int logicalCpu){
        const string P=@"\Process V2(*)\",D=@"\PhysicalDisk(*)\",M=@"\Memory\",C=@"\Processor Information(_Total)\";
        Check(Open(null,UIntPtr.Zero,out query),"Open query");
        Register(P,ProcessFields);Register(D,DiskFields);Register(M,MemoryFields);Register(C,CpuFields);
        Ensure(65536);
        using(var sys=Writer(folder,"system.csv",Header("sample,utc,phase,monotonic_seconds,interval_seconds,collection_and_processing_ms,physical_total_bytes,physical_available_bytes,physical_used_bytes,commit_bytes,commit_limit_bytes",MemoryFields)+","+String.Join(",",CpuFields)))
        using(var pro=Writer(folder,"processes.csv","sample,utc,phase,instance,pid,parent_pid,process_name,creation_utc,elapsed_start_token,elapsed_seconds,group,working_set_bytes,private_working_set_bytes,private_commit_bytes,working_set_lifetime_peak_bytes,cpu_raw_pct,cpu_machine_pct,io_read_bytes_sec,io_write_bytes_sec,page_faults_sec"))
        using(var disk=Writer(folder,"disk.csv",Header("sample,utc,phase,instance,is_total",DiskFields)))
        using(var agg=Writer(folder,"aggregates.csv","sample,utc,phase,group,process_count,private_working_set_bytes,private_working_set_valid_count,private_commit_bytes,private_commit_valid_count,cpu_machine_pct,cpu_valid_count,io_read_bytes_sec,io_read_valid_count,io_write_bytes_sec,io_write_valid_count"))
        using(var evt=Writer(folder,"events.csv","utc,event,monotonic_seconds"))
        using(var err=Writer(folder,"issues.csv","sample,utc,counter,instance,status,reason")){
            issues=err;long filetime;Check(Collect(query,out filetime),"Warm-up collection");
            Thread.Sleep(1000);
            var clock=Stopwatch.StartNew();double next=0,prev=Double.NaN,recovery=-1;bool ready=false;
            var previous=new Dictionary<string,long>(StringComparer.OrdinalIgnoreCase);
            var identities=new Dictionary<string,Identity>(StringComparer.OrdinalIgnoreCase);
            Row(evt,Utc(),idle?"idle_test_start":"baseline_start","0");evt.Flush();
            Console.WriteLine(idle?"Idle test running. Leave the computer idle.":"30-second baseline running. Leave the computer idle.");
            while(true){
                double now=clock.Elapsed.TotalSeconds;
                if(now<next){Thread.Sleep(Math.Max(1,(int)((next-now)*1000)));continue;}
                if(idle && now>=idleSeconds)break;
                if(!idle && !ready && now>=30){ready=true;Row(evt,Utc(),"baseline_complete",F(now));evt.Flush();Console.WriteLine("Baseline complete. Run workload. After it finishes, return here and press R for recovery.");}
                if(!idle && ready && recovery<0 && Console.KeyAvailable){if(Console.ReadKey(true).Key==ConsoleKey.R){recovery=clock.Elapsed.TotalSeconds;Row(evt,Utc(),"recovery_start",F(recovery));evt.Flush();Console.WriteLine("Recovery started. Leave the computer idle.");}}
                if(recovery>=0 && now-recovery>=30)break;
                string phase=idle?"idle_test":recovery>=0?"recovery":ready?"workload_window":"baseline";
                double started=clock.Elapsed.TotalSeconds;sample++;utc=Utc();
                uint collection=Collect(query,out filetime);
                if(collection!=0){Issue("QUERY","",collection,"collection failed; sample omitted");err.Flush();previous.Clear();identities.Clear();next=Math.Max(next+1,Math.Ceiling(clock.Elapsed.TotalSeconds));continue;}
                utc=DateTime.FromFileTimeUtc(filetime).ToString("o",Inv);
                var process=new Dictionary<string,double>[ProcessFields.Length];for(int i=0;i<process.Length;i++)process[i]=Values(P+ProcessFields[i]);
                var starts=Starts(P+"Elapsed Time");
                var groups=new Dictionary<string,Group>();foreach(string key in new string[]{"edge","python_candidates","duckdb_candidates","monitor","other"})groups.Add(key,new Group());
                var current=new Dictionary<string,long>(StringComparer.OrdinalIgnoreCase);var currentIds=new Dictionary<string,Identity>(StringComparer.OrdinalIgnoreCase);
                var seenPids=new HashSet<int>();
                foreach(var kv in process[0]){
                    string instance=kv.Key;double pidValue=kv.Value;if(instance.Equals("_Total",StringComparison.OrdinalIgnoreCase)||!Finite(pidValue)||pidValue<=0||pidValue>Int32.MaxValue||Math.Floor(pidValue)!=pidValue)continue;
                    int pid=(int)pidValue;if(!seenPids.Add(pid)){Issue(P+"Process ID",instance,0,"duplicate PID; later row omitted");continue;}
                    long token;bool haveToken=starts.TryGetValue(instance,out token)&&token>0;long priorToken;
                    bool same=haveToken&&previous.TryGetValue(instance,out priorToken)&&priorToken==token;
                    if(haveToken)current[instance]=token;
                    Identity ident;if(!same||!identities.TryGetValue(instance,out ident))ident=Identify(instance,pid);currentIds[instance]=ident;
                    double[] v=new double[ProcessFields.Length];for(int i=0;i<v.Length;i++)v[i]=Get(process[i],instance);
                    // Rate counters need a prior sample of the same process lifetime.
                    if(!same){v[7]=v[8]=v[9]=v[10]=Double.NaN;}
                    if(v[7]<0||v[7]>100.0*logicalCpu*1.05){Issue(P+"% Processor Time",instance,0,"CPU outside expected range");v[7]=Double.NaN;}
                    string group=Classify(ident.Name,pid,monitor);double normalized=v[7]/logicalCpu;
                    groups[group].Add(new double[]{v[4],v[5],normalized,v[8],v[9]});
                    Row(pro,S(sample),utc,phase,instance,S(pid),F(v[1]),ident.Name,ident.StartUtc,haveToken?S(token):"",F(v[2]),group,F(v[3]),F(v[4]),F(v[5]),F(v[6]),F(v[7]),F(normalized),F(v[8]),F(v[9]),F(v[10]));
                }
                if(!seenPids.Contains(monitor))Issue(P+"Process ID","",0,"monitor PID missing");
                previous=current;identities=currentIds;
                if(seenPids.Count>0 && seenPids.Contains(monitor)){foreach(var pair in groups)WriteCombined(agg,new string[]{S(sample),utc,phase,pair.Key},pair.Value.Cells());}else Issue(P+"Process ID","",0,"aggregate rows omitted because PID coverage failed");
                var disks=new Dictionary<string,double>[DiskFields.Length];var names=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                for(int i=0;i<disks.Length;i++){disks[i]=Values(D+DiskFields[i]);foreach(string name in disks[i].Keys)names.Add(name);}
                foreach(string name in names){string[] data=new string[disks.Length];for(int i=0;i<data.Length;i++)data[i]=F(Get(disks[i],name));WriteCombined(disk,new string[]{S(sample),utc,phase,name,name.Equals("_Total",StringComparison.OrdinalIgnoreCase)?"1":"0"},data);}
                var info=new PerfInfo();info.Size=(uint)Marshal.SizeOf(typeof(PerfInfo));
                string total="",available="",used="",commit="",limit="";
                if(GetPerformanceInfo(ref info,info.Size)){ulong page=info.PageSize.ToUInt64();ulong t=info.PhysicalTotal.ToUInt64()*page,a=info.PhysicalAvailable.ToUInt64()*page;total=S(t);available=S(a);used=a<=t?S(t-a):"";commit=S(info.CommitTotal.ToUInt64()*page);limit=S(info.CommitLimit.ToUInt64()*page);}else Issue("GetPerformanceInfo","",(uint)Marshal.GetLastWin32Error(),"system memory API failed");
                var scalars=new List<string>();foreach(string field in MemoryFields)scalars.Add(F(Scalar(M+field)));foreach(string field in CpuFields)scalars.Add(F(Scalar(C+field)));
                if(sample%5==0){pro.Flush();disk.Flush();agg.Flush();err.Flush();}
                double workMs=(clock.Elapsed.TotalSeconds-started)*1000;
                WriteCombined(sys,new string[]{S(sample),utc,phase,F(started),F(started-prev),F(workMs),total,available,used,commit,limit},scalars.ToArray());
                if(sample%5==0)sys.Flush();prev=started;
                next+=1;while(next<clock.Elapsed.TotalSeconds)next+=1;
            }
            Row(evt,Utc(),idle?"idle_test_end":"recovery_end",F(clock.Elapsed.TotalSeconds));evt.Flush();
            Console.WriteLine("Completed. Collected "+sample.ToString(Inv)+" sample attempts.");
        }
    }
}
'@
}
$utc = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ')
$folder = Join-Path $OutputRoot ($Label + '_' + $utc)
New-Item -ItemType Directory -Path $folder -ErrorAction Stop | Out-Null
$logical = [Environment]::ProcessorCount
$meta = [ordered]@{
    version = '0.1-candidate'; mode = $Mode; label = $Label; created_utc = [DateTime]::UtcNow.ToString('o')
    computer = $env:COMPUTERNAME; os_version = [Environment]::OSVersion.Version.ToString(); powershell_version = $PSVersionTable.PSVersion.ToString()
    logical_processors = $logical; monitor_pid = $PID; nominal_sample_seconds = 1; baseline_seconds = 30; recovery_seconds = 30
    idle_test_seconds = $IdleSeconds; memory = 'GetPerformanceInfo pages times page size; used = total minus available; PDH memory counters separately sampled'
    private_memory = 'Process V2 Working Set - Private and Private Bytes; not additive to each other or system totals'
    groups = 'Edge executable only; Python and DuckDB candidate names, not verified workload attribution; no shared working-set sums'
    rates = 'PDH formatted DOUBLE|NOSCALE|NOCAP100; CPU divided by logical processor count; first sample per process lifetime blank'
    identity = 'PID plus raw elapsed start token; creation UTC best effort via Process.StartTime; blank when inaccessible'
    invalid_samples = 'Blank values, issues.csv; group sum blank when any member missing; absent group has zero count and zero sums'
    timing = 'PDH UTC timestamp, monotonic collection start and elapsed interval; system API and PDH not atomic; collection_and_processing_ms excludes final system row write'
    cache = 'Cache state not controlled by monitor'; status = 'started'
}
$meta | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $folder 'metadata.json') -Encoding UTF8
Write-Host "Output: $folder"
$monitor = New-Object Red5MonitorV01
try {
    $monitor.Run($folder, ($Mode -eq 'IdleTest'), $IdleSeconds, $PID, $logical)
    $meta['status'] = 'completed'
} catch {
    $meta['status'] = 'failed'; $meta['error'] = $_.Exception.ToString(); throw
} finally {
    $monitor.Dispose()
    $meta['finished_utc'] = [DateTime]::UtcNow.ToString('o')
    $meta | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $folder 'metadata.json') -Encoding UTF8
}
