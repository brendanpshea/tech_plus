# Argument maps for the case studies

Each `.argmap` file is the source for the `.svg` beside it. The notation comes from
[argument_maps](https://github.com/brendanpshea/argument_maps) (see `decks/README.md` there):
`+` links premises, `->` supports, `-x` objects to, and `(unstated)` marks an unstated premise.

To change a map, edit the `.argmap` file and run this from the `tech_plus` folder,
with a copy of `argument_maps` that has had `npm ci` run in it:

    node tools/build_argmaps.mjs ../argument_maps
