# SQL tools

This package has three components: `sqlEditor` for editing and displaying SQL, `dataTable` for displaying results, and `databaseProvider` for managing databases. Their public APIs are exported from `@sqlvalley/sql`.


## sqlEditor

`SQLEditor` is a controlled editor with SQL highlighting and autocomplete. Supply `value` and `onChange`; optionally supply `completionSchema` (table names mapped to column names). `onExecute` handles Ctrl+Enter or Cmd+Enter. The consumer decides how and when to execute queries.

The editor uses hard tabs for indentation and displays each tab as two columns. Pressing Tab and Shift+Tab therefore adds and removes one indentation level as a single character.

`SQLDisplay` displays read-only SQL, and `ISQL` displays it inline.

```tsx
import { SQLEditor, SQLDisplay, ISQL } from '@sqlvalley/sql'

<SQLEditor value={query} onChange={setQuery} onExecute={runQuery} />
<SQLDisplay>{'SELECT * FROM employees'}</SQLDisplay>
<ISQL>SELECT</ISQL>
```


## dataTable

`DataTable` accepts `TableData`: `{ columns, values }` with readonly column names and rows of `unknown` cells. SQL.js query results fit directly. Cells format nulls, booleans, and numbers, while other text wraps when necessary to keep the full value visible.

Pagination is enabled by default, with a maximum of 100 displayed rows. Use `maxRows`, `showPagination`, `compact`, and `highlightHeader` to adjust the display. Set `maxRows={Infinity}` to allow all rows. Both paginated and unpaginated tables grow with their contents and scroll horizontally when necessary.

The shared MUI DataGrid renderer preserves query order by default. Set `controls` to enable sorting, filtering, and per-column menus, as used in Data Explorer. It does not display a toolbar or column-hiding controls.

Tables fill their container by default. Supply `width` to set an explicit width, using a number in pixels (for example, `width={800}`) or a CSS width string. This also applies to the no-data placeholder.

Column widths account for wrapping: headers can wrap after underscores, and email/username columns (including `buyer`, `vendor`, and `owned_by`) can wrap at punctuation or within long identifiers. Ordinary text keeps whole words together. Sorting, filtering, and copied values retain the original text.

Use `DrawingTable` for tables inside drawings. It uses the same renderer, always shows all rows without pagination or sorting/filtering controls, and defaults to compact styling. Its props exclude `showPagination`, `maxRows`, and `controls`; other display options, including `width` and `compact`, remain configurable.

```tsx
import { DataTable, DrawingTable } from '@sqlvalley/sql'

<DataTable data={result} compact />
<DataTable data={result} maxRows={Infinity} controls />
<DataTable data={{ columns: ['name'], values: [['Alice'], ['Bob']] }} showPagination={false} />
<DrawingTable data={result} width={800} />
```


## databaseProvider

Place `DatabaseProvider` inside `SQLJSProvider` and pass a stable `source` containing `tableKeys`, `buildSql({ tables, size })`, and optionally `datasetSizes` and `buildCompletionSchema(tableKeys)`. The application supplies the data source.

```tsx
import { SQLJSProvider } from '@sqlvalley/sqljs'
import { DatabaseProvider } from '@sqlvalley/sql'

<SQLJSProvider>
	<DatabaseProvider source={source}>
		<Application />
	</DatabaseProvider>
</SQLJSProvider>
```

Within the provider, acquire a database and query it:

```tsx
import { useDatabase, useDatasetSize, useQuery } from '@sqlvalley/sql'

const [size, setSize] = useDatasetSize()
const handle = useDatabase({ tables: ['employees'], size })
const { results, loading, error } = useQuery(handle, 'SELECT * FROM employees')
```

A handle exposes `database`, `loading`, `error`, and `reset()`. Omit `tables` to load all tables. Specify `size` when the source declares dataset sizes, and omit it otherwise. `useDatabases({ tables, sizes })` returns handles for several sizes; omitting `sizes` selects all declared sizes.

Pass `readOnly: true` when acquiring a database to restrict `executeQuery` to read-only SQL after the dataset is loaded and after each reset. Pass `{ readOnly: true }` to `executeQuery` to enforce the same policy for a single call on a writable database.

Without a `key`, databases close when their consumer unmounts. An optional `key` shares and retains matching databases until the provider unmounts or its source changes; this does not persist across page reloads.

`useQuery` reruns when its database, query, or tracked database revision changes; an undefined query skips execution. `useQueryResult` returns only the first result. For explicit execution, call the exported `executeQuery(handle.database, query)` once available. It executes all statements and preserves column metadata for empty result sets, unlike SQL.js `exec()`.

Set `trackChanges: true` when acquiring a database to have `executeQuery` publish observed row or schema writes automatically. `useDatabaseRevision(database)` returns zero for a fresh database and increments on tracked changes. A reset replaces the database and starts a fresh revision.

For previews, pass `{ maxRows: 1000 }` to `executeQuery` or `1000` as the third argument to `useQuery`. The limit applies to each result set. A result has `truncated: true` if SQLite yields another row beyond the limit. `DataTable` uses that flag in its pagination footer.

Dataset selection uses local state by default, starting at `defaultDatasetSize` or the first source size. Supply `datasetSizeHandle={[datasetSize, setDatasetSize]}` to `DatabaseProvider` to control it externally, for example through an application store. Its setter must support both values and functional updates, like a React state setter. The provider uses `useControllableState`; controlled/uncontrolled mode must stay fixed while mounted. Dataset sizes are validated before being exposed or updated, and `defaultDatasetSize` is only supported in uncontrolled mode.
