// Phrases that show what the saxophone can do. Each is plain MuseCode in F minor: change a
// word after a note, or the level around a bar, and hear it. Most notes are plainly tongued:
// a gesture is heard because the notes around it have none. They stay in the alto's warm
// register, F3 to F4 as heard; only a shout climbs to C5.
const MOODS = {
  "Il pleure": "level(50) { 5,:q.!scoop 4,:e 3,:q r:q }\nlevel(75) { r:e 3,:e 4,:e 5,:e 6,:q. r:e }\nlevel(65) { 5,:q 4,:e 3,:e 2,:h!vib }\nlevel(40) { r:q 3,:e 2,:e 1,:q.!subtone!fall r:e }",
  "Il crie": "level(95) { 1:q!growl 1:e 3:e 4:q. r:e }\nlevel(110) { r:e 4:e 4:e 3:e 5:q.!fall r:e }\nlevel(95) { 5:e 5:e r:e 4:e 3:e 1:e r:q }\nlevel(115) { 3:q!growl 4:e 3:e 1:q.!fall r:e }",
  "Il rit": "level(70) { 5,:e 5,:e 6,:e 5,:e r:e 4,:e 5,:e r:e }\nlevel(85) { 7,:e 7,:e 1:e 7,:e r:e 5,:e 7,:e r:e }\nlevel(105) { 3:e!slap 2:e 1:e 7,:e 5,:q!fall r:q }",
  "Il chante": "level(60) { 1,:q. 2,:e 3,:h!vib }\nlevel(70) { r:e 5,:e 4,:e 3,:e 2,:q. r:e }\nlevel(100) { 3,:q 5,:q 1:q.!vib r:e }\nlevel(60) { 7,:e 5,:e 4,:e 3,:e 1,:q.!fall r:e }",
  "Il murmure": "level(40) { r:e 1,:e 2,:e 3,:e 5,:q.!subtone r:e }\nlevel(35) { r:q 4,:e 3,:e 2,:e 1,:e 2,:q }\nlevel(50) { 1,:e 3,:e 4,:e 5,:e 7,:q. r:e }\nlevel(35) { 3,:e 2,:e 1,:h!subtone r:q }",
  "Il danse": "level(85) { 1:q. 7,:q. 5,:q }\nlevel(95) { r:e 5,:e 6,:e 5,:e 4,:e 3,:e 4,:q }\nlevel(110) { 3,:e 4,:e 5,:e 7,:e 1:q.!scoop r:e }\nlevel(90) { 1:e r:e 5,:e 3,:e 1,:q.!fall r:e }",
  "Catalogue": "5,:h!scoop r:h 5,:h!fall r:h 5,:h!doit r:h 5,:h!bend r:h\n3,:h!gliss 1:h r:h 5,:h!growl r:h 5,:h!flutter r:h 5,:h!subtone r:h\n5,:h!sfp r:h 5,:h!swell r:h 5,:q!ghost 5,:q r:h 5,:h!vib r:h\n5,:h!straight r:h 5,:q!slap 5,:q!slap r:h 5,:h!split r:h 3,:q 4,:q!slur 5,:q!slur 1:q!slur\nlevel(40) { 5,:h } r:h level(70) { 5,:h } r:h level(115) { 5,:h } r:h",
}
if (typeof module !== "undefined") module.exports = { MOODS }
