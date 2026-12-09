.timer on
SELECT name, value FROM duckdb_settings() WHERE name IN ('threads','memory_limit','max_memory','preserve_insertion_order','temp_directory','max_temp_directory_size','external_threads','allocator_background_threads') ORDER BY name;
CREATE TABLE staging AS SELECT "REF_DATE", "GEO", "DGUID", "Violations", "Statistics", "UOM", "UOM_ID", "SCALAR_FACTOR", "SCALAR_ID", "VECTOR", "COORDINATE", "VALUE", "STATUS", "SYMBOL", "TERMINATED", "DECIMALS", replace(filename, chr(92), '/') AS source_path FROM read_csv(['C:/MySuitcase/Fixture_29M_Plus.csv'], header=true, all_varchar=true, delim=',', filename=true, force_not_null=['REF_DATE', 'GEO', 'DGUID', 'Violations', 'Statistics', 'UOM', 'UOM_ID', 'SCALAR_FACTOR', 'SCALAR_ID', 'VECTOR', 'COORDINATE', 'VALUE', 'STATUS', 'SYMBOL', 'TERMINATED', 'DECIMALS']);
COPY (SELECT "REF_DATE" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/REF_DATE.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "GEO" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/GEO.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "DGUID" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/DGUID.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "Violations" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/Violations.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "Statistics" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/Statistics.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "UOM" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/UOM.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "UOM_ID" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/UOM_ID.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "SCALAR_FACTOR" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/SCALAR_FACTOR.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "SCALAR_ID" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/SCALAR_ID.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "VECTOR" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/VECTOR.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "COORDINATE" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/COORDINATE.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "VALUE" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/VALUE.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "STATUS" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/STATUS.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "SYMBOL" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/SYMBOL.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "TERMINATED" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/TERMINATED.csv' (FORMAT CSV, HEADER true);
COPY (SELECT "DECIMALS" FROM staging WHERE source_path = 'C:/MySuitcase/Fixture_29M_Plus.csv') TO 'C:/DSBenchmark/DuckDB/Experiment3/Work/out_01/DECIMALS.csv' (FORMAT CSV, HEADER true);
