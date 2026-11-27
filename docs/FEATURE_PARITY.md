# Recipe workspace scope

Updated: 2026-11-27. This is an implementation inventory, not a claim of full CyberChef compatibility or market leadership.

| Capability | SecTools implementation | Remaining scope |
|---|---|---|
| Operations | 65 composable operations plus 65 standalone tools | CyberChef has a broader operation ecosystem; standalone tools are not all recipe operations |
| Execution | Automatic/manual, step forward, pre-operation breakpoints, disable/reorder, intermediate results, cancellable worker | Fork/Merge, branching and loops are not implemented; step forward recomputes the prefix |
| Recipes | Named local saves, JSON import/export, step-only URL links, 8 bilingual tutorials | Only a subset of CyberChef names/arguments is accepted; no full schema compatibility |
| Binary files | Raw input and output download, hex/Base64/text views, byte operations | 10 MiB input cap; no multi-gigabyte processing, streaming or byte-linked highlighting |
| Mobile | Vertical navigation, wrapped filters, packet cards, touch sorting, 16px inputs | Large datasets remain better suited to desktop use |
| Discoverability | Chinese/English pages, canonical/hreflang, sitemap, linked tutorials and comparison | Search traffic and retention improvements require measurement after release |

## Import compatibility

The authoritative mapping is `chefMap` in `lib/recipe-storage.ts`. Accepted names cover Base64, hex, SHA hashes, CRC32, letter case, trimming and gzip/zlib inflation. URL operations and whitespace removal remain available as native SecTools operations but are not imported from CyberChef because their byte/default semantics differ. Only explicitly validated argument combinations are accepted. No CyberChef code or npm dependency is bundled. Recipes containing unsupported operations are rejected atomically.

## Validation

Unit tests compare tutorial fixtures against exact outputs, verify binary/hash/HMAC vectors, JSON Pointer behavior, resource limits, strict import validation and saved-recipe filtering. Browser tests exercise Chinese and English tools, breakpoints and continuation, saves/reload, imports, binary downloads and cancellation of an expensive regular expression. Layout checks visit static pages at 320, 390, 768 and 1280px; populated mobile workspace and packet views get additional checks.

No benchmark against CyberChef or usage ranking has been measured. The public comparison links to [CyberChef’s official feature documentation](https://github.com/gchq/CyberChef#features). Future parity work should start with representative real recipes, documented semantics and benchmark fixtures before expanding compatibility claims.
