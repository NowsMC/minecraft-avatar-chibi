export const HELP = `usage: chibi <skin.png|url...> [options]

  --out <dir>             output directory (default out)
  --size <n>              pixels per view (default 32)
  --angles <list>         default -45,-30,-20,0,20,30,45
  --pitch <deg>           camera tilt (default 12)
  --samples <n>           supersampling per pixel side (default 4)
  --sheet-scale <n>       sheet upscale (default 6)
  --bg <#rrggbb|none>     sheet background (default #e8e8ee)
  --outline <#rrggbb|none>
  --model <auto|classic|slim>
  --proportions <chibi|classic>
  --no-overlay
  --no-walk
  --walk-angles <list>    default 0,-45,45
  --frames <n>            walk frames (default 4)
  --swing <deg>           limb swing (default 30)
  --item <image>          held item image
  --item-hand <right|left>
  --item-size <units>     longest side (default 9)
  --item-mode <billboard|front|side>
  --item-rotation <deg>
  --item-arm <deg>        raise the holding arm forward
  --sheet-only            skip individual files
  -h, --help
`;
