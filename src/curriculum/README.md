# Curriculum - Configuration and tools

This folder contains the module tree, curriculum configuration, and reusable tools for defining modules. Concrete module content and its dynamic registries live in `src/modules`.

The curriculum does not import concrete modules. Navigation combines the curriculum definition with the content, provider, and exercise registries exported by `src/modules`.

Import public tools from `@/curriculum`. Internal files use relative imports to keep loading and hot-reload dependencies independent.

- `moduleDefinition.ts` and `modulePresentation.ts`: module IDs, prerequisites, names, and descriptions.
- `buildModuleExercises.ts`: builds exercise registrations with curriculum defaults. Modules load the resulting registrations through their own exercise registry.
- `database`: table introductions, the curriculum-specific `SqlModuleProvider`, and the story database source. Story rows and modifications apply only to the full dataset. The small dataset uses the mock-data CSV files directly; when available, `record_changes` has its schema but no rows in the small dataset.
- `schemas`: shared lesson content describing the SQL Valley, Companies, and Shopping datasets.
- `skillTreeVisualizations`: SQL, relational-algebra, and Datalog layouts plus their shared registry. Navigation owns paths and menu labels.

Generic query figures and `useTheoryPageDatabase` live in `@/learning`; they consume the current database context without looking up curriculum modules.

Follow-up module selection lives in `@sqlvalley/progress`. Navigation validates the stored goal and supplies the curriculum tree, allowed module IDs, and completion state to `getNextModuleId`.

The exercise HMR registry in `src/modules` must stay independent of runtime exercise imports. Vite injects its import into exercise builder modules; update that path when moving the registry.
