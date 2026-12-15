# cache userToken and authToken
	[ -d .cache ] || mkdir .cache && cd .cache

	# create artist file
	[ ! -f artists.data ] && echo -en > artists.data

	# remove empty caches
	[ ! -s userToken.data ] && [ -f userToken.data ] && rm userToken.data 
	[ ! -s authToken.data ] && [ -f authToken.data ] && rm authToken.data 

	# cache usertoken if passed, error otherwise
	[ ! -z $userToken ] && echo -en "$userToken" > userToken.data
	[ ! -f userToken.data ] && echo -en "\033[91m\033[1mError:\033[0m you need to pass a userToken !!! \033[90m(ie. userToken=asdf123 docker compose up --build)\033[0m" && exit 1

	# cache or scrape authtoken
	[ ! -f authToken.data ] && ( lightpanda run --load-resources iframe ../music.js > authToken.data )
	[ ! -f authToken.data ] && echo -en "\033[91m\033[1mError:\033[0m failed to scrape authToken (try again?) !!! \033[90m(ps. can be manually extracted from the iframe element on music.apple.com, then cached at spider/.cache/authToken.data )\033[0m" && exit 1

	# clear output cache
	[ -f output.data ] && rm output.data; touch output.data

cd /root/.cache
export LIGHTPANDA_DISABLE_TELEMETRY=true
export LP_USERTOKEN=$(cat userToken.data)
export LP_AUTHTOKEN=$(cat authToken.data)
export LP_SYNCTIME=$(( $(date +%s) + $delay ))
export LP_LOOPTIME=$loop

cd /root

function log() { printf "sh: [sync%+i] %s\n" $(($(date +%s)-$LP_SYNCTIME)) "$@"; }

# init js 
( cat ./music.js ./spidr.js | lightpanda run - >> .cache/output.data ) &


# init sh
source ./spidr.sh
