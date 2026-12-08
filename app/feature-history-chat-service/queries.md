## Warming up with suitable format to content that possiblily can be so long

```
SELECT SUBSTR(string_meta_value, 1, 100) FROM long_text_meta_value;
```

## Enumerating, so I know where it starts and ends
```
SELECT
    id,
    SUBSTR(string_meta_value, 1, 100)
FROM long_text_meta_value;
```

## From most recent descending to olds
```
SELECT
    id,
    SUBSTR(string_meta_value, 1, 100)
FROM long_text_meta_value
ORDER BY id DESC;
```

## Preparing to left joins

```
SELECT
    ltmv.id,
    SUBSTR(ltmv.string_meta_value, 1, 100)
FROM long_text_meta_value ltmv
ORDER BY ltmv.id DESC;
```

## Now, the name of data
```
SELECT
    ltmv.id,
    mn.content_id,
    mn.meta_name,
    SUBSTR(ltmv.string_meta_value, 1, 200)
FROM long_text_meta_value ltmv
LEFT JOIN meta_names mn
    ON mn.id = ltmv.meta_names_id
ORDER BY ltmv.id DESC;
```

## Queting only chatids
```
SELECT
    ltmv.id,
    mn.content_id,
    mn.meta_name,
    SUBSTR(ltmv.string_meta_value, 1, 200)
FROM long_text_meta_value ltmv
LEFT JOIN meta_names mn
    ON mn.id = ltmv.meta_names_id
WHERE 
ORDER BY ltmv.id DESC;
```