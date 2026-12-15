# apple-music-artist-spider

## arguments
- you can pass `userToken`, `delay`, and `loop` as shell variables to the daemon
- userToken needs to be passed once on setup
- delay needs to be long enough for lightpanda to startup on your machine (5 seconds is a reasonable default)
- loop is how often the daemon updates the list of urls

## how to setup
- extract your media-user-token cookie from music.apple.com
- run `git clone https://github.com/IlliterateLexicon/apple-music-artist-spider && cd apple-music-artist-spider`
- run `userToken=YOUR_COOKIE docker compose up --build`

## how to use
- run `delay=3 loop=10800 docker compose up --build`
- this will then output album urls to `spider/.cache/artists.data` every 3 hours
