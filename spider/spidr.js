let sync, albums; do {
	// await inital sync; get loop timeout
	if ( music.time() < music.synctime ) continue; music.log("sync")
	sync = Date.now() + (music.looptime*1000) 
	
	// [albums] <- [artists] <- [songs] <- [user library]
	albums = await music.getSongArtistsAlbums()
	console.log(albums.join('\n'))
	music.log(`wrote ${albums.length} album urls. waiting for read.`)

	// sh reads at 3/4 of looptime; sync with sh
	music.sleep(sync)
	music.synctime = music.time()
} while ( true )
