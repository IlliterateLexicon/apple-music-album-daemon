log "init"

while [ true ]; do
	# block till inital sync, start time in background, wait 3/4 of loop (letting spidr.js write to output.data)
	[ $LP_SYNCTIME -gt $(date +%s) ] && continue; log "sync"

	# start timer in background, wait 3/4 of loop (allowing js to write)
	( sleep $LP_LOOPTIME ) & sleep $((($LP_LOOPTIME/4)*3)); sync=$!

	# concat cached data with new data; remove nonunique artists and sort; write to cache; clear output
	( cd /root/.cache/; cat artists.data output.data | sort -u | tee artists.data > /dev/null; > output.data )
	
	log "read data from output. waiting for sync"
	wait $sync
	export LP_SYNCTIME=$(date +%s)
done
