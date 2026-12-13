# Red5Sorcery research monitor v0.5 candidate (Windows PowerShell 5.1 x64).
# Standalone idle qualification or dot-source with -Mode Library.
# Original monitor_performance.ps1 is not modified.
[CmdletBinding()]
param(
    [ValidateSet('IdleTest','Library')][string]$Mode = 'IdleTest',
    [ValidatePattern('^[A-Za-z0-9_-]{1,80}$')][string]$Label = 'IDLE_TEST_V05',
    [string]$OutputRoot = 'C:\DSBenchmark\Monitoring',
    [ValidateRange(10,3600)][int]$IdleSeconds = 60,
    [ValidatePattern('^[A-Za-z]$')][string]$DriveLetter = 'C'
)
if (-not [Environment]::Is64BitProcess) { throw 'Run 64-bit Windows PowerShell.' }
if (-not ('Red5ResearchMonitorV05' -as [type])) {
Add-Type -Language CSharp -ErrorAction Stop -TypeDefinition @'
using System;
using System.IO;
using System.Text;
using System.Globalization;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Text.RegularExpressions;

public sealed class Red5ResearchMonitorV05 : IDisposable {
    public const int IntervalMs = 1000;
    const uint MoreData = 0x800007D2, Fmt = 0x00009200, FmtBounded = 0x00001200;
    const double MinFinishRateSeconds = 0.25;
    const string Cpu = @"\Processor Information(*)\% Processor Time";
    const string Disk = @"\PhysicalDisk(*)\";
    const string PagesIn = @"\Memory\Pages Input/sec", PagesOut = @"\Memory\Pages Output/sec";
    static readonly string[] DiskFields = { "% Idle Time", "Disk Read Bytes/sec", "Disk Write Bytes/sec", "Avg. Disk sec/Read", "Avg. Disk sec/Write" };
    static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
    [DllImport("pdh.dll", EntryPoint="PdhOpenQueryW", CharSet=CharSet.Unicode, ExactSpelling=true)]
    static extern uint Open(string source, UIntPtr user, out IntPtr query);
    [DllImport("pdh.dll", EntryPoint="PdhAddCounterW", CharSet=CharSet.Unicode, ExactSpelling=true)]
    static extern uint Add(IntPtr query, string path, UIntPtr user, out IntPtr counter);
    [DllImport("pdh.dll", EntryPoint="PdhCollectQueryDataWithTime", ExactSpelling=true)]
    static extern uint Collect(IntPtr query, out long filetime);
    [DllImport("pdh.dll", EntryPoint="PdhGetFormattedCounterArrayW", ExactSpelling=true)]
    static extern uint ArrayValue(IntPtr counter, uint format, ref uint size, out uint count, IntPtr buffer);
    [DllImport("pdh.dll", EntryPoint="PdhGetFormattedCounterValue", ExactSpelling=true)]
    static extern uint ScalarValue(IntPtr counter, uint format, IntPtr type, out Value value);
    [DllImport("pdh.dll", EntryPoint="PdhCloseQuery", ExactSpelling=true)]
    static extern uint Close(IntPtr query);
    [DllImport("psapi.dll", SetLastError=true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    static extern bool GetPerformanceInfo(ref PerfInfo info, uint size);
    [DllImport("kernel32.dll", SetLastError=true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    static extern bool GetSystemTimes(out long idle, out long kernel, out long user);
    [StructLayout(LayoutKind.Sequential)] struct Value { public uint Status; public double Data; }
    [StructLayout(LayoutKind.Sequential)] struct Item { public IntPtr Name; public Value Data; }
    [StructLayout(LayoutKind.Sequential)] struct PerfInfo {
        public uint Size;
        public UIntPtr CommitTotal, CommitLimit, CommitPeak, PhysicalTotal, PhysicalAvailable,
            SystemCache, KernelTotal, KernelPaged, KernelNonpaged, PageSize;
        public uint HandleCount, ProcessCount, ThreadCount;
    }
    readonly Dictionary<string,IntPtr> handles = new Dictionary<string,IntPtr>();
    readonly List<Sample> samples = new List<Sample>();
    readonly List<string[]> issues = new List<string[]>();
    readonly ManualResetEvent stop = new ManualResetEvent(false);
    readonly Stopwatch clock = new Stopwatch();
    IntPtr query, buffer;
    uint capacity;
    readonly int expectedCpu, diskNumber;
    string[] cpuNames;
    string diskName;
    Thread worker;
    Exception workerError;
    bool started, ended, disposed;
    double previous = Double.NaN;
    int sampleNumber;
    long skipped;
    public string DiskInstance { get { return diskName; } }
    public string[] LogicalInstances { get { return (string[])cpuNames.Clone(); } }
    public int SampleCount { get { return samples.Count; } }
    public int IssueCount { get { return issues.Count; } }
    public long SkippedTicks { get { return skipped; } }
    public double WindowSeconds { get; private set; }
    public double TotalPhysicalMiB { get; private set; }
    sealed class Sample {
        public int Number; public string Utc, Kind, RateState;
        public double Time, Interval, WorkMs;
        public long SkippedBefore;
        public double[] Data;
        public long? CpuBusy100ns;
    }
    static bool Valid(uint s) { return s == 0 || s == 1; }
    static bool Finite(double x) { return !Double.IsNaN(x) && !Double.IsInfinity(x); }
    static string F(double x) { return Finite(x) ? x.ToString("R",Inv) : ""; }
    static string S(object x) { return Convert.ToString(x,Inv); }
    static string Utc() { return DateTime.UtcNow.ToString("o",Inv); }
    static void Check(uint s,string op) { if(s!=0) throw new InvalidOperationException(op+": 0x"+s.ToString("X8")); }
    void Issue(string path,string instance,uint status,string reason) {
        issues.Add(new string[]{S(sampleNumber),Utc(),path,instance,"0x"+status.ToString("X8"),reason});
    }
    void Register(string path) { IntPtr h; Check(Add(query,path,UIntPtr.Zero,out h),"Add "+path); handles.Add(path,h); }
    void Ensure(uint n) {
        if(n<=capacity) return;
        uint target=Math.Max(n,Math.Max(65536U,capacity*2));
        if(target>64*1024*1024) throw new InvalidOperationException("Unexpected PDH buffer size");
        if(buffer!=IntPtr.Zero) Marshal.FreeHGlobal(buffer);
        buffer=IntPtr.Zero; capacity=0;
        buffer=Marshal.AllocHGlobal((int)target); capacity=target;
    }
    Dictionary<string,double> Values(string path) {
        var result=new Dictionary<string,double>(StringComparer.OrdinalIgnoreCase);
        for(int attempt=0;attempt<4;attempt++) {
            uint size=capacity,count=0;
            uint format = path == Disk+DiskFields[0] ? FmtBounded : Fmt;
            uint status=ArrayValue(handles[path],format,ref size,out count,buffer);
            if(status==MoreData) { Ensure(size); continue; }
            if(status!=0) { Issue(path,"",status,"array retrieval failed"); return result; }
            int stride=Marshal.SizeOf(typeof(Item));
            for(int i=0;i<count;i++) {
                Item v=(Item)Marshal.PtrToStructure(IntPtr.Add(buffer,i*stride),typeof(Item));
                string name=Marshal.PtrToStringUni(v.Name)??"";
                double val=Valid(v.Data.Status)&&Finite(v.Data.Data)?v.Data.Data:Double.NaN;
                if(!Finite(val)) Issue(path,name,v.Data.Status,"invalid instance value");
                if(result.ContainsKey(name)) { result[name]=Double.NaN; Issue(path,name,0,"duplicate instance"); }
                else result.Add(name,val);
            }
            return result;
        }
        Issue(path,"",MoreData,"buffer retries exhausted"); return result;
    }
    double Scalar(string path) {
        Value v; uint s=ScalarValue(handles[path],Fmt,IntPtr.Zero,out v);
        if(s==0&&Valid(v.Status)&&Finite(v.Data)) return v.Data;
        Issue(path,"",s==0?v.Status:s,"invalid scalar"); return Double.NaN;
    }
    double Get(Dictionary<string,double> map,string name,string path) {
        double v; if(map.TryGetValue(name,out v)) return v;
        Issue(path,name,0,"expected instance missing"); return Double.NaN;
    }
    double Range(double value,double low,double high,string path,string instance) {
        if(!Finite(value)) return Double.NaN;
        if(value<low||value>high) { Issue(path,instance,0,"value outside expected range"); return Double.NaN; }
        return value;
    }
    public Red5ResearchMonitorV05(int physicalDiskNumber,int logicalProcessors) {
        diskNumber=physicalDiskNumber; expectedCpu=logicalProcessors;
        try {
            Check(Open(null,UIntPtr.Zero,out query),"Open PDH query");
            Ensure(65536);
            Register(Cpu);
            foreach(string field in DiskFields) Register(Disk+field);
            Register(PagesIn); Register(PagesOut);
            // Prime rate counters and identify fixed instances before any timed work.
            long ft; Check(Collect(query,out ft),"Prime PDH query");
            Thread.Sleep(IntervalMs);
            Check(Collect(query,out ft),"Identify PDH instances");
            var cpu=Values(Cpu); var names=new List<string>();
            foreach(string name in cpu.Keys) if(Regex.IsMatch(name,@"^\d+,\d+$")) names.Add(name);
            names.Sort(delegate(string a,string b) {
                string[] x=a.Split(','), y=b.Split(',');
                int cmp=Int32.Parse(x[0],Inv).CompareTo(Int32.Parse(y[0],Inv));
                return cmp!=0?cmp:Int32.Parse(x[1],Inv).CompareTo(Int32.Parse(y[1],Inv));
            });
            if(names.Count!=expectedCpu||!cpu.ContainsKey("_Total")) throw new InvalidOperationException("Unexpected Processor Information instances; found "+String.Join(";",names.ToArray()));
            cpuNames=names.ToArray();
            var disks=Values(Disk+DiskFields[0]); var matches=new List<string>();
            foreach(string name in disks.Keys) if(Regex.IsMatch(name,"^"+diskNumber.ToString(Inv)+@"(?:\s|$)")) matches.Add(name);
            if(matches.Count!=1) throw new InvalidOperationException("Cannot uniquely map physical disk "+diskNumber+" to PDH; available: "+String.Join(";",new List<string>(disks.Keys).ToArray()));
            diskName=matches[0];
            if(issues.Count>0) throw new InvalidOperationException("PDH preflight reported invalid instances; first: "+String.Join(" | ",issues[0]));
        } catch { Dispose(); throw; }
    }
    void Capture(string kind) {
        var s=new Sample(); s.Number=++sampleNumber; s.Kind=kind; s.SkippedBefore=skipped;
        double begin=clock.Elapsed.TotalSeconds;
        bool omitRates = kind=="finish" && Finite(previous) && begin-previous<MinFinishRateSeconds;
        long ft; uint rc=omitRates ? 0U : Collect(query,out ft);
        s.RateState=omitRates ? "omitted_short_finish" : (rc==0 ? "collected" : "query_failed");
        s.Time=clock.Elapsed.TotalSeconds; s.Utc=Utc(); s.Interval=s.Time-previous; previous=s.Time;
        s.Data=new double[10+cpuNames.Length]; for(int i=0;i<s.Data.Length;i++) s.Data[i]=Double.NaN;
        if(!omitRates && rc==0) {
            var cpu=Values(Cpu);
            s.Data[0]=Range(Get(cpu,"_Total",Cpu),0,100,Cpu,"_Total");
            for(int i=0;i<cpuNames.Length;i++) s.Data[10+i]=Range(Get(cpu,cpuNames[i],Cpu),0,100,Cpu,cpuNames[i]);
            for(int i=0;i<DiskFields.Length;i++) {
                string path=Disk+DiskFields[i]; double v=Get(Values(path),diskName,path);
                if(i==0) s.Data[3]=100-Range(v,0,100,path,diskName);
                else if(i<=2) s.Data[3+i]=Range(v,0,Double.MaxValue,path,diskName)/1048576.0;
                else s.Data[3+i]=Range(v,0,Double.MaxValue,path,diskName)*1000.0;
            }
            s.Data[8]=Range(Scalar(PagesIn),0,Double.MaxValue,PagesIn,"");
            s.Data[9]=Range(Scalar(PagesOut),0,Double.MaxValue,PagesOut,"");
        } else if(!omitRates) Issue("QUERY","",rc,"collection failed; PDH values blank");
        var info=new PerfInfo(); info.Size=(uint)Marshal.SizeOf(typeof(PerfInfo));
        if(GetPerformanceInfo(ref info,info.Size)) {
            double page=info.PageSize.ToUInt64();
            double total=info.PhysicalTotal.ToUInt64()*page, available=info.PhysicalAvailable.ToUInt64()*page;
            TotalPhysicalMiB=total/1048576.0;
            if(available<=total) s.Data[1]=(total-available)/1048576.0;
            else Issue("GetPerformanceInfo","",0,"available exceeds total");
            s.Data[2]=info.CommitTotal.ToUInt64()*page/1048576.0;
        } else Issue("GetPerformanceInfo","",(uint)Marshal.GetLastWin32Error(),"memory snapshot failed");
        long idle,kernel,user;
        if(GetSystemTimes(out idle,out kernel,out user)) s.CpuBusy100ns=kernel+user-idle;
        else Issue("GetSystemTimes","",(uint)Marshal.GetLastWin32Error(),"cumulative busy CPU counter failed");
        s.WorkMs=(clock.Elapsed.TotalSeconds-begin)*1000;
        samples.Add(s);
    }
    public void Start() {
        if(disposed||started) throw new InvalidOperationException("Create a fresh monitor instance for each standalone window");
        // Refresh the PDH baseline and allow a full rate interval before the window.
        // Constructor discovery alone is insufficient if Start follows immediately.
        long primeTime; Check(Collect(query,out primeTime),"Refresh PDH baseline");
        Thread.Sleep(IntervalMs);
        started=true; clock.Start(); Capture("start");
        worker=new Thread(delegate() {
            try {
                long next=IntervalMs;
                while(true) {
                    long wait=Math.Max(0,next-clock.ElapsedMilliseconds);
                    if(stop.WaitOne((int)Math.Min(wait,Int32.MaxValue))) return;
                    Capture("periodic"); next+=IntervalMs;
                    while(next<=clock.ElapsedMilliseconds) { next+=IntervalMs; skipped++; }
                }
            } catch(Exception e) { workerError=e; }
        });
        worker.IsBackground=true; worker.Name="Red5 PDH sampler"; worker.Start();
    }
    public void Stop() {
        if(!started||ended) throw new InvalidOperationException("Monitor not running");
        stop.Set(); worker.Join();
        Capture("finish"); WindowSeconds=clock.Elapsed.TotalSeconds; clock.Stop(); ended=true;
        if(workerError!=null) throw new InvalidOperationException("Sampling thread failed",workerError);
    }
    static string Csv(string s) { if(s==null)return ""; return s.IndexOfAny(new char[]{',','"','\r','\n'})>=0?"\""+s.Replace("\"","\"\"")+"\"":s; }
    static void Row(StreamWriter w,IEnumerable<string> cells) { bool first=true; foreach(string cell in cells) { if(!first)w.Write(','); w.Write(Csv(cell)); first=false; } w.WriteLine(); }
    public void Save(string folder) {
        if(started&&!ended) throw new InvalidOperationException("Stop sampling before writing files");
        Directory.CreateDirectory(folder);
        using(var w=new StreamWriter(Path.Combine(folder,"samples.csv"),false,new UTF8Encoding(false),65536)) {
            var header=new List<string>{"sample","utc","kind","rate_state","monotonic_seconds","interval_seconds","collection_ms","skipped_ticks_cumulative","cpu_total_pct","physical_used_mib","committed_mib","disk_active_pct","disk_read_mib_s","disk_write_mib_s","disk_read_latency_ms","disk_write_latency_ms","pages_input_s","pages_output_s"};
            foreach(string name in cpuNames) header.Add("cpu_"+name.Replace(',','_')+"_pct");
            header.Add("cpu_busy_100ns_cumulative"); Row(w,header);
            foreach(var s in samples) {
                var cells=new List<string>{S(s.Number),s.Utc,s.Kind,s.RateState,F(s.Time),F(s.Interval),F(s.WorkMs),S(s.SkippedBefore)};
                foreach(double value in s.Data) cells.Add(F(value));
                cells.Add(s.CpuBusy100ns.HasValue?S(s.CpuBusy100ns.Value):""); Row(w,cells);
            }
        }
        using(var w=new StreamWriter(Path.Combine(folder,"issues.csv"),false,new UTF8Encoding(false))) {
            w.WriteLine("sample,utc,counter,instance,status,reason"); foreach(var issue in issues) Row(w,issue);
        }
    }
    public void Dispose() {
        if(disposed)return;
        if(worker!=null&&worker.IsAlive) { stop.Set(); worker.Join(); }
        if(buffer!=IntPtr.Zero) { Marshal.FreeHGlobal(buffer); buffer=IntPtr.Zero; }
        if(query!=IntPtr.Zero) { Close(query); query=IntPtr.Zero; }
        stop.Dispose(); disposed=true;
    }
}
'@
}
# Library mode defines the native component only; no test or disk writes.
if ($Mode -eq 'Library') { return }
$ErrorActionPreference = 'Stop'
$partition = Get-Partition -DriveLetter $DriveLetter -ErrorAction Stop
$diskNumber = [int]$partition.DiskNumber
$logical = [Environment]::ProcessorCount
$utc = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ')
$folder = Join-Path $OutputRoot ($Label + '_' + $utc)
New-Item -ItemType Directory -Path $folder -ErrorAction Stop | Out-Null
$meta = [ordered]@{
    version = '0.5-candidate'; mode = $Mode; label = $Label
    computer = $env:COMPUTERNAME; os_version = [Environment]::OSVersion.Version.ToString()
    powershell_version = $PSVersionTable.PSVersion.ToString(); logical_processors = $logical
    drive_letter = $DriveLetter; physical_disk_number = $diskNumber; nominal_sample_ms = 1000
    idle_test_seconds = $IdleSeconds; started_utc = [DateTime]::UtcNow.ToString('o')
    cpu = 'Processor Information % Processor Time; all logical instances and _Total; cumulative busy time GetSystemTimes (kernel + user - idle)'
    memory = 'GetPerformanceInfo: physical total minus available; commit total, in MiB'
    disk = 'Single physical disk containing the selected drive; active = 100 minus % Idle Time (PDH default upper cap of 100 applied to idle percentage only); throughput MiB/s; latency ms'
    paging = 'Memory Pages Input/sec and Pages Output/sec; not pagefile-exclusive'
    rate_timing = 'Rate counters describe preceding collection interval; Start refreshes the PDH baseline and waits one full nominal interval outside the observation window; start rate is pre-window; finish rates omitted when elapsed since previous sample is below 0.25 s (rate_state=omitted_short_finish); memory and cumulative CPU still captured; actual UTC/monotonic timestamps recorded'
    missing_values = 'Unexpected invalid readings blank with issues.csv; intentional short finish omission marked in rate_state; no silent zero substitution'; status = 'started'
}
$monitor = $null
try {
    $monitor = New-Object Red5ResearchMonitorV05 -ArgumentList $diskNumber,$logical
    $meta['disk_instance'] = $monitor.DiskInstance
    $meta['logical_instances'] = @($monitor.LogicalInstances)
    Write-Host "Monitoring $DriveLetter`: (physical disk $diskNumber) for $IdleSeconds seconds. Leave the machine idle."
    Write-Host "Output: $folder"
    # Start() refreshes and primes rate counters before the observation window.
    $p = [Diagnostics.Process]::GetCurrentProcess()
    $cpuStart = $p.TotalProcessorTime.TotalSeconds
    $watch = [Diagnostics.Stopwatch]::StartNew()
    $monitor.Start()
    Start-Sleep -Seconds $IdleSeconds
    $monitor.Stop()
    $watch.Stop(); $p.Refresh()
    $meta['monitor_cpu_scope'] = 'Host CPU from before Start through Stop, including baseline refresh; denominator is observation window times logical processors (conservative accounting)'
    $meta['monitor_process_cpu_seconds'] = $p.TotalProcessorTime.TotalSeconds - $cpuStart
    $meta['wall_seconds_including_start_priming'] = $watch.Elapsed.TotalSeconds
    $meta['window_seconds'] = $monitor.WindowSeconds
    $meta['samples'] = $monitor.SampleCount
    $meta['issues'] = $monitor.IssueCount
    $meta['skipped_ticks'] = $monitor.SkippedTicks
    $meta['physical_total_mib'] = $monitor.TotalPhysicalMiB
    $meta['monitor_process_cpu_pct_of_machine'] = 100.0 * $meta['monitor_process_cpu_seconds'] / ($monitor.WindowSeconds * $logical)
    $monitor.Save($folder)
    $meta['status'] = if ($monitor.IssueCount -eq 0 -and $monitor.SkippedTicks -eq 0) { 'completed' } else { 'completed_with_issues' }
} catch {
    $meta['status'] = 'failed'; $meta['error'] = $_.Exception.ToString(); throw
} finally {
    if ($null -ne $monitor) { $monitor.Dispose() }
    $meta['finished_utc'] = [DateTime]::UtcNow.ToString('o')
    $meta | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $folder 'metadata.json') -Encoding UTF8
}
Write-Host "Completed: $($meta['status']); $($meta['samples']) samples; $($meta['issues']) issues; $($meta['skipped_ticks']) skipped ticks."
Write-Host "Monitor CPU seconds: $($meta['monitor_process_cpu_seconds'])"
Write-Host "Evidence: $folder"
