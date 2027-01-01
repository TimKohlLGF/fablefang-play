#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
app=Build/IOS/Resources/Assets.xcassets/AppIcon.appiconset
mkdir -p "$app" Store
convert ../tactics/art/troops.webp -crop 209x209+0+0 +repage -resize 1024x1024 -strip PNG24:"$app/RiverRush.png"
convert ../tactics/art/troops.webp -crop 209x209+0+0 +repage -resize 512x512 -strip PNG32:Store/Play-512.png
for pair in 'ldpi 36' 'mdpi 48' 'hdpi 72' 'xhdpi 96' 'xxhdpi 144' 'xxxhdpi 192';do
 set -- $pair
 mkdir -p Build/Android/res/drawable-$1
 convert Store/Play-512.png -resize "$2"x"$2" -strip PNG32:Build/Android/res/drawable-$1/icon.png
done
convert ../tactics/art/premium-realms.webp -crop 418x627+0+0 +repage -resize 1024x500^ -gravity center -extent 1024x500 -fill '#04183488' -colorize 48% \
 \( ../tactics/art/units-a.webp -gravity NorthWest -crop 215x215+0+0 +repage -resize 422x422 \) -gravity west -geometry +32+8 -composite \
 \( ../tactics/art/units-a.webp -gravity NorthWest -crop 215x215+882+0 +repage -resize 411x411 \) -gravity east -geometry +36+8 -composite \
 -gravity center -font DejaVu-Serif-Bold -pointsize 95 -stroke '#101b2c' -strokewidth 16 -fill '#f7cb63' -annotate +0-48 RIVER -annotate +0+48 RUSH \
 -stroke none -fill '#fff4bd' -annotate +0-52 RIVER -fill '#ffd471' -annotate +0+44 RUSH -strip PNG24:Store/Play-feature.png
