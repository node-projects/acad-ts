# Repository memory

This folder stores durable project conventions and decisions that future work in this repository must follow.

## ACadSharp upstream synchronization

Always sync in this order: DomCR/ACadSharp → our `ACadSharp/` C# fork → acad-ts.
Keep the upstream history intact. Never squash the subtree.

1. Fetch upstream without importing its release tags. On a new clone add the remote
   with `git remote add --no-tags acadsharp https://github.com/DomCR/ACadSharp.git`.
2. Run `git fetch --no-tags acadsharp master`, then
   `git merge --no-ff -s ort -Xsubtree=ACadSharp acadsharp/master`.
   Preserve local backports and DotNetProjects packaging. Mirror any upstream
   submodule changes in the root `.gitmodules`. Run `git submodule update --init --recursive`.
3. Test the merged fork and pack all targets using [.NET CI](../.github/workflows/dotnet.yml).
   Record the merged upstream SHA separately from the TypeScript review cursor.
4. Compare the resulting fork with TypeScript, including fork-only fixes and merge
   resolutions. Port and test applicable changes, then update the ledger and README.

- Review ACadSharp in chronological/topological commit order from the last compared SHA.
- For every applicable upstream commit, create a corresponding local Git commit immediately after converting and verifying it.
- Put the full upstream SHA in the local commit message, using `ACadSharp: <upstream subject> (<sha>)` where practical.
- Do not combine independent upstream commits into one local feature commit merely because they touch the same files.
- Do not create empty commits for upstream merges, release bumps, C#-only refactors, tests, or documentation that require no TypeScript change; record those as reviewed/no-op in the audit instead.
- Update the last-compared SHA only after every preceding upstream commit has been reviewed and its applicable local commit has been created.
- Never push these synchronization commits unless the user explicitly asks.

The detailed comparison ledger is maintained in [`docs/acadsharp-upstream-sync.md`](../docs/acadsharp-upstream-sync.md).
