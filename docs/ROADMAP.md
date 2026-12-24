# Roadmap

Decided by the owner on 2026-12-23. The ten stages and the 54 build tasks stay as they are: [task-backlog.md](../study/v1/results/task-backlog.md) is their plan and [IMPLEMENTATION-MATRIX.md](IMPLEMENTATION-MATRIX.md) their state. This page says what belongs where, and in which order the rest comes.

## Two repositories

| Repository | Holds | For whom |
| --- | --- | --- |
| [ornev-tech/Lozema](https://github.com/ornev-tech/Lozema), public, MIT | The whole core: design system, component library, admin application, the kit for modules, and the public side of updates, isolation and features | Everybody. It works in full without the other one |
| `ornev-tech/Lozema-Enterprise`, private | Commercial modules, and the services with which the owner licenses, delivers and watches them | The owner. A customer receives only the built modules that the license allows, never this repository |

There is no third repository. The private one is a monorepo with a directory for each part: owner's console, commercial modules, licensing, updates, analytics, registry of modules, and infrastructure. Each service and each commercial module is built, tested, packed, versioned and deployed on its own.

Rules between the two:

- The private repository uses released packages of the public one. The public one never needs anything of the private one, not even to build or to test.
- Nothing about the inside of the private services stands in the public repository: no tables, no internal routes, no keys.
- The owner's console, the analytics, the code of the licensing server and all signing keys never reach a customer, nor does a module that the customer did not license.

## Order

| Step | What | State |
| --- | --- | --- |
| 1 | The 54 build tasks, and the module system in the public core | In progress |
| 1a | Task management in the public core, [tasks/README.md](tasks/README.md) | In progress, beside step 1 |
| 2 | One review by the owner: application, component library and theme editor | After step 1 |
| 3 | The Design Freeze, `main` and the first release | Only with the owner's own words |
| 4 | The private repository: its structure, then one pipeline for each part | Can begin as soon as the repository exists, beside steps 1 and 2 |
| 5 | Registry of modules and delivery, then licensing, then the owner's console, then analytics | After step 4. In this order, because each needs the one before |
| 6 | The first commercial module, from its package to the installation at a customer | After licensing |
| 7 | Services in production, `lozema.com` with documentation and modules | Only with the owner's own words: [deployment-plan.md](development/deployment-plan.md) |

Work goes on through GitHub only and depends on nobody's own computer.
