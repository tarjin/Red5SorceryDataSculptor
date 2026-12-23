"""Independent typed logical-tree qualification using pinned PyArrow."""
import sys,json,pathlib,pyarrow as pa,pyarrow.parquet as pq
assert pa.__version__=="22.0.0"
out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
types={
 "numbers":pa.list_(pa.int64()),
 "study":pa.struct([pa.field("name",pa.string()),pa.field("samples",pa.list_(pa.struct([pa.field("id",pa.string()),pa.field("values",pa.list_(pa.int32()))])))]),
 "nested":pa.list_(pa.list_(pa.string())),
 "mapping":pa.map_(pa.string(),pa.int64()),
 "special":pa.struct([pa.field("__proto__",pa.string())])
}
values={
 "numbers":[[1,2,None],None,[],[3,3],[0]],
 "study":[{"name":"A","samples":[{"id":"s1","values":[1,None,2]},None,{"id":"s2","values":[]}]},None,{"name":"B","samples":[]},{"name":"C","samples":None},{"name":"D","samples":[{"id":"s3","values":[5]}]}],
 "nested":[[["a|~|b","c"],[],None],None,[],[["__DS_NULL__",""]],[["a","b"]]],
 "mapping":[[("x",1),("y",None)],None,[],[("z",2)],[("a",4),("b",5)]],
 "special":[{"__proto__":"original"},None,{"__proto__":None},{"__proto__":""},{"__proto__":"x"}]
}
table=pa.table({n:pa.array(values[n],type=t) for n,t in types.items()})
def canonical(t,v):
    if v is None:return ["NULL",None]
    if pa.types.is_struct(t):return ["OBJECT",[[f.name,canonical(f.type,v[f.name])] for f in t]]
    if pa.types.is_list(t):return ["ARRAY",[canonical(t.value_type,x) for x in v]]
    if pa.types.is_map(t):return ["MAP",[["OBJECT",[["key",canonical(t.key_type,k)],["value",canonical(t.item_type,x)]]] for k,x in v]]
    if pa.types.is_integer(t):return ["INTEGER",str(v)]
    if pa.types.is_string(t):return ["STRING",v]
    raise ValueError(t)
expected=[["OBJECT",[[n,canonical(t,values[n][i])] for n,t in types.items()]] for i in range(5)]
(out/"hierarchy-expected.json").write_text(json.dumps(expected))
(out/"hierarchy-fields.json").write_text(json.dumps(list(types)))
for codec in ["NONE","snappy","gzip","zstd"]:
    p=out/("hierarchy-"+codec+".parquet")
    pq.write_table(table,p,compression=codec,row_group_size=2,data_page_version="2.0")
    assert pq.read_table(p).equals(table)
