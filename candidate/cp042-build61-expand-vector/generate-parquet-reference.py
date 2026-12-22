"""Independent qualification data and expected text from PyArrow 22.0.0."""
import sys,json,decimal, pathlib, pyarrow as pa, pyarrow.parquet as pq
assert pa.__version__=="22.0.0"
out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
D=decimal.Decimal
fields={"str":pa.array(["001","Québec, NS","",None,'a"b\nline'],type=pa.string()),"int64":pa.array([2**63-1,-2**63,0,None,42],type=pa.int64()),"uint64":pa.array([2**64-1,2**63,0,None,42],type=pa.uint64()),"decimal":pa.array([D("12345678901234567890.1234"), D("-9876543210987654321.0001"),D("0.0000"),None,D("0.0700")],type=pa.decimal128(28,4)),"float64":pa.array([1.5,-2.25,0.125,None,42.5],type=pa.float64()),"bool":pa.array([True,False,None,True,False]),"bin":pa.array([b'\x00\xff',b'abc',b'',None,b'\x80'],type=pa.binary()),"timestamp":pa.array([1234567890123456789,-1,0,None,17],type=pa.timestamp('ns')),"nested":pa.array([[1,2],[],None,[3],[4,5]],type=pa.list_(pa.int32()))}
table=pa.table(fields)
selected=list(fields)[:-1]
def quote(x):
 if x=="" or any(c in x for c in ',\r\n"'):return '"'+x.replace('"','""')+'"'
 return x
def value(n,a,i):
 if n=="timestamp":
  x=a.cast(pa.int64())[i].as_py()
  return "__DS_NULL__" if x is None else str(x)
 x=a[i].as_py()
 if x is None:return "__DS_NULL__"
 if n=="bool":return str(x).lower()
 if n=="bin":return "0x"+x.hex()
 return str(x)
expected=",".join(selected)+"\n"+"".join(",".join(quote(value(n,fields[n],i)) for n in selected)+"\n" for i in range(5))
(out/"expected.csv").write_bytes(expected.encode("utf-8"));(out/"fields.json").write_text(json.dumps(selected))
for codec in ["NONE","snappy","gzip","zstd"]:
 p=out/(codec+".parquet");pq.write_table(table,p,compression=codec,row_group_size=2,data_page_version="2.0")
 # Independent reader verifies the writer's underlying values and original row order.
 assert pq.read_table(p).equals(table)
