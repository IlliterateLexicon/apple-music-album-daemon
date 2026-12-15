let music = {}


// some utility functions
music.time  =          () => { return Math.floor(Date.now() / 1000) }
music.log   =    (...msg) => { console.error(`js: [sync${( new Intl.NumberFormat("en-US", {signDisplay: "always"})).format (music.time()-music.synctime)}] ${msg.join("\t")}`) }
music.lpenv = async (env) => { return await music.page.evaluate(`"$LP_${env.toUpperCase()}"`) }
music.sleep = async (sec) => { return music.page.waitForScript(`Date.now() >= ${sec}`, { timeout: 864 * 100000 }) }

// create page, goto origin, load env varibles
music.init = async function() {
	// goto origin; 
	[ this.page, this.origin, this.apibase ] = [ new Page(), "music.apple.com", "api.music.apple.com/v1" ]
	await this.page.goto(this.origin) 
	
	// get times and tokens
	this.synctime  = await this.lpenv("synctime")
  this.looptime  = await this.lpenv("looptime")  
	this.userToken = await this.lpenv("usertoken")
	this.authToken = await this.lpenv("authtoken")
	this.log(`init`)

	// if no authtoken was passed: get iframe authtoken & dump to stdout
	if ( this.authToken == "\$LP_AUTHTOKEN" ) console.log(await this.page.evaluate(`new URLSearchParams(new URL(document.body.querySelector("iframe").src).search).get("devToken")`));
}

// send an async request to the apple music api 
music.request = async function (href, args, func) {
	args = args ? args : []
	func = func ? func : res => res;
	const endpoint = `https://${this.apibase}/${href}?${encodeURI(args.join("&"))}`
	const headers  = `{ headers: { accept: '*/*', authorization: "Bearer ${this.authToken}", "media-user-token": "${this.userToken}" }}`
	return this.page.evaluate(`return await fetch("${endpoint}", ${headers}).then(res => res.json())`).then(res => func(JSON.parse(res)))
}

// send a async pageinated request to the apple music api
music.pageinatedRequest = async function (page, numb, href, args, func, add_pagging_args) {
	const [ ttl, rem, off ] = [ numb, numb%page, numb-numb%page ]
	func = func ? func : async json => json.data;
	const resolveArgs = (args, off, num, add_pagging_args) => (add_pagging_args ? args.concat(["offset="+off, "limit="+num]) : args).map(arg => typeof(arg) == "function" ? arg(off, num) : arg)

	let requests = [];
	for (let ofi=0; ofi<off; ofi+=page)
	requests.push( music.request(href, resolveArgs(args, ofi, page, add_pagging_args), func ));
	requests.push( music.request(href, resolveArgs(args, off, rem,  add_pagging_args), func ));
	return Promise.all(requests).then(json => json.flat().filter(Boolean))
}

// library functions
music.getTotal    = async (type) => music.request("me/library/"+type, ["limit=1"]).then(res => res.meta.total)
music.getSongs    = async (num, func) => music.pageinatedRequest(100, num, "me/library/songs", [], func, true)

// catalog functions
music.getSongCids = async (num) => music.getSongs(num ? num : await music.getTotal("songs"), json => json.data?.map(song => song.attributes.playParams?.catalogId))
music.getSongArtistsCids = async function (num) {
	const [ cids, args ] = [ await music.getSongCids(num), [ "includeOnly=artists", (off, num) => "ids="+cids.slice(off,off+num).join(",") ]]
	const func = async ( response ) => response?.data.map(song => song.relationships.artists.data?.map(artist => artist?.id))
	return music.pageinatedRequest( 300, cids.length, "catalog/us/songs", args, func, false).then(artists => [...new Set(artists.flat())])
}

music.getSongArtistsAlbums = async function (num) {
	const [ cids, args ] = [ await music.getSongArtistsCids(num), [ "includeOnly=albums", (off, num) => "ids="+cids.slice(off,off+num).join(",") ]]
	const func = async ( response ) => response?.data.map(artist => artist.relationships.albums.data?.map(album => album.attributes.url))
	return music.pageinatedRequest( 50, cids.length, "catalog/us/artists", args, func, false).then(artists => [...new Set(artists.flat())])
}

await music.init()
