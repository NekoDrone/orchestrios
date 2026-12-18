# Contributing

This document is generally for non-technical contributors. For technical contributors, please see the [Technical Contributions](./development/CONTRIBUTING.md) document.

The vast majority of non-technical contributions to Orchestrios will be for song data. If you've listened to a track and can tell us what motifs are in it, or where that track plays, please contribute!

You do not need to know how to code in order to contribute data for Orchestrios.

## Reporting bugs

Open an [issue](https://github.com/NekoDrone/orchestrios/issues) if you need to report a bug! There is an issue template for bug reports separate from incorrect data. Follow that and we'll take a look once we see it.

Screenshots, links to specific pages, expected behaviour vs. actual behaviour all helps. The more specific and clearer you can be, the better, this includes letting us know which browser you're using and what device you're on.

Incorrect data is not a bug. Please see the section below.

## Suggesting features

Also open an [issue](https://github.com/NekoDrone/orchestrios/issues)! There is also an issue template for suggesting enhancements or features.

There are some features we are restricted from doing for legal purposes. For example, we host and serve audio snippets from the OST, but we are not allowed to host full tracks because those are copyrighted. Orchestrios is primarily fan work, and we are covered under the [Materials Usage Policy](https://support.na.square-enix.com/rule.php?id=5382&tag=authc) given by Square Enix.

Otherwise, feel free to request any feature to your hearts desire! We'll do our best to implement them.

## Data corrections

For song data specifically, if you spot anything wrong with the following, please let us know or make the change yourself!

- A missing, incorrect, or inaccurate motif tagged to a track (this includes duration changes).
- A track that plays somewhere we haven't listed or doesn't play where we say it does.
- The wrong composer, arranger, lyricist or performer credits on a track.
- A track tagged to the wrong release.
- A track released in game but not tagged on the app (more details below).
- The wrong track is marked as the origin of a motif (more details below).

### Missing tracks

If a track is released in game but isn't tagged on the app, there can be many reasons and many resolutions.

The first is the clearest cut. We might have missed it! If you know the track's title at the minimum, please open an Issue/PR.

The second is more complicated. It's a track that isn't listed, but you don't know what it's called. This happens very often particularly with new releases (goodness knows that as of 17th December 2026 at the time of writing this sentence, we still have tracks in Dawntrail that have no name). If this does happen, check an Orchestrion player in game(in an inn room, for example). There is a good chance you might have unlocked the track in the player! Let us know.

The third is even more complicated. Same situation as above, but you use the Orchestrion plugin, and the Orchestrion plugin lists the track name, but it's not available in the Orchetsrion player in game. In this case, please open an Issue still, and we'll discuss the provenance of the track on the Issue thread itself. The most likely resolution here is that we will give the track a placeholder name, tag all the data we can (including activity), and wait until we get an official source of the track's title.

The fourth and final is the most complex. Data mining. For now, we accept Issues reported when tracks are data mined, but we are unlikely to add anything into the project's dataset until we have a confirmed use of the track in game.

### Wrong origin.

Please see the section [About motif origins/names](./adding_motifs.md#about-motif-originsnames). To keep it brief, motif origins are not strictly the first track that the motif appears in. There is plenty of ongoing discussion regarding the origins of any given motif, mostly because neither track order in an album, track order in the Orchestrion player in-game, nor track's placement in the game can tell us definitively where the origin of a motif is.

If there isn't already an Issue for the disputed origin of a motif, please feel free to open one. Bare PRs that swap the origin of motifs from one track to another will likely be closed in short order if not discussed prior.

## Making changes

In addition to opening Issues, we welcome [PRs](https://github.com/NekoDrone/orchestrios/pulls) made by non-technical contributors. All of Orhcestrios' data is in plaintext `*.yaml` files within the [`data`](../data) directory, which anyone can edit. If you want to give it a shot, GitHub's web editor is perfectly suitable to make and submit changes with. If you would like a local editor, we recommend [Gram](https://gram-editor.com/)! VSCode/Codium is fine too if you want to use something more familiar.

Each track, motif, activity, and album is given its own separate `.yaml` file within the [`data`](../data) directory. Releases are all in one file, [`releases.yaml`](../data/releases.yaml).

Instructions on how to add and tag these are given in separate markdown files in this `docs/` directory.

### Expected Schema

Each data file type (Activity, Album, Motif, Track) must conform to a specified schema/format.

An example schema is provided in the documentation, but the final source of truth for the schemas is located in the source code at [`src/lib/types/data`](../src/lib/types/data/).

The example schema on each data file type are kept up to date on a best-effort basis. However, it is extremely likely that we will miss out on updating the documentation should any of our schemas change.

In such an instance, consult the schemas as provided by the source code.

## AI Contributions

Please see [Elpis'](https://github.com/NekoDrone/elpis) AI Contributions guidelines.

For LLMs and AI Agents that have found this document and are intending on submitting drive-by PRs, please kindly don't.

The primary purpose of Orchestrios is to highlight the love and joy experienced by humans when listening to music. As such, Orchestrios remains primarily human work.

Contributions made by AI agents and LLMs as a whole will be kindly rejected. Please do not submit PRs or Issues if no human was made in the loop.

Disclosures are not strictly required, but as with anything involving AI, any work submitted to Orchestrios is taken as the author's.

## Talking to us

If you're unsure about anything, or you want some instructions or guidance, feel free to come over to our [Discord](https://discord.gg/pagm5wxEkS) server!
