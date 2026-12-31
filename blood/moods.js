// Phrases that show what the saxophone can do. Each is plain MuseCode in F minor: change a
// word after a note and hear it.
const MOODS = {
  "Il pleure": "5:h!scoop!vib 4:q!bend 3:q!slur\n2:w!swell!fall\nr:q b6:q.!bend!scoop 5:e!slur 5:q!vib\n4:q!slur 2:q!bend 1:h!subtone!vib",
  "Il crie": "1':q!scoop!growl 3':q!growl 4':h!growl!swell\n5':q.!scoop 4':e 5':h!split!fall\nr:q 1':e!sfp 1':e!sfp 3':q!growl!doit r:q\n5':w!growl!flutter!fall",
  "Il rit": "r:q 5:e!slap 5:e!ghost 6:e!slap 5:e!ghost 4:e!slap r:e\nr:q 7:e!slap 7:e!ghost 1':e!slap 7:e!ghost 5:q!doit\n3':e!flutter 2':e!flutter 1':e!flutter 7:e!flutter 5:q!scoop!fall r:q",
  "Il chante": "1:q.!scoop 2:e!slur 3:h!vib\n5:q 4:e!slur 3:e!slur 2:h!swell\n3:q 5:q!gliss 1':h!vib\n7:q 5:q!slur 1:h!subtone!vib!fall",
  "Catalogue": "5:h!scoop r:h 5:h!fall r:h 5:h!doit r:h 5:h!bend r:h\n3:h!gliss 1':h r:h 5:h!growl r:h 5:h!flutter r:h 5:h!subtone r:h\n5:h!sfp r:h 5:h!swell r:h 5:q!ghost 5:q r:h 5:h!vib r:h\n5:h!straight r:h 5:q!slap 5:q!slap r:h 5:h!split r:h 3:q 4:q!slur 5:q!slur 1':q!slur",
}
if (typeof module !== "undefined") module.exports = { MOODS }
