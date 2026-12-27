# 《冬の記憶》 · WHITE ALBUM 2 五人收藏卡

壁纸制作 [MaxforCherubim](https://github.com/MaxforCherubim)。非官方同人项目，供 Windows 上的 Wallpaper Engine 使用。

**直接使用壁纸**　打开 [Steam 创意工坊作品页](https://steamcommunity.com/sharedfiles/filedetails/?id=3864174465)，或在 Wallpaper Engine 创意工坊搜索「白色相簿2 五人收藏卡」。作品通过工坊审核后即可订阅，订阅版无需运行下面的生成工具。若链接暂时不可见，可稍后再试。

[下载源码 ZIP](https://github.com/MaxforCherubim/wa2-winter-cards/archive/refs/heads/main.zip) · [提交问题](https://github.com/MaxforCherubim/wa2-winter-cards/issues/new/choose) · [查看已有反馈](https://github.com/MaxforCherubim/wa2-winter-cards/issues)

五张收藏卡在桌面上翻转。冬马和纱和小木曾雪菜各有 5 套立绘，杉浦小春、和泉千晶和风冈麻理各有 3 套，共 19 套，场景随服装变化。横屏右上角可以显示本地曲目和播放进度，竖屏时移至底部。隐藏纪念卡涉及结局，未通关时建议先关闭。

## 从源码构建个人版

这份源码只含制作工具和壁纸模板。程序从每位使用者自己持有的《WHITE ALBUM2》本篇和 Special Contents 中读取图片、标志和字形。程序仅以只读方式访问游戏文件，在源码目录下新建独立的个人使用版本，不修改游戏，也不联网下载素材。

**禁止二次分发读取到的游戏数据及其转换结果。请勿将生成的 private-* 目录、含素材的壁纸或游戏文件上传到创意工坊、代码仓库或网盘分享。** 游戏素材权利归 AQUAPLUS 等相关权利人所有。请阅读 [AQUAPLUS 素材使用说明](https://aquaplus.jp/copyright/)。自制代码采用署名、非商用共享条款，见 LICENSE.txt。

### 在本机生成

1. 解压源码，放在游戏目录以外的可写位置。建议使用本地非同步目录。准备 Node.js 22 和 FFmpeg，确认终端中可以运行 node 和 ffmpeg。
2. 准备自己的 PC 版游戏。Special Contents 中需有 char.pak、bak.pak、fnt.pak 和 grp.pak，本篇中需有 grp.pak。其他版本如文件格式不同可能无法使用。
3. 在解压目录打开 PowerShell，按实际位置替换下面的两个路径，保持参数顺序。

~~~powershell
node .\prepare.cjs "D:\Games\WHITE ALBUM2 Special Contents" "D:\Games\WHITE ALBUM2"
~~~

4. 等到终端显示「完成」，在 Wallpaper Engine 中从本地打开输出的 private-xxxxxx 目录下的 CardEdition/project.json。直接在浏览器打开 index.html 只能预览画面，壁纸属性需要 Wallpaper Engine 提供。每次运行都会生成一个新目录。

**未通关请注意**　壁纸默认可能展示两张含结局内容的纪念卡。可以先在设置中关闭「隐藏纪念卡」，或在生成前将 template/project.json 内 rarecard 的 value 改为 false。

## 音乐可选

不提供音频目录时，生成的版本默认关闭音乐。可在壁纸属性中选择「自选本地音乐」，然后粘贴自己可使用且宿主允许访问的本地文件路径。右上角显示文件名和进度。没有音乐不影响翻牌。

曲目表支持 71 个版本，器乐曲、演唱版和同名改编分别计入。随机播放会先播完已导入的版本再重洗，尽量隔开同名曲目。在宿主允许本地存储时，重启会保留未播列表。

如果已有下表中任意几首可使用的本地 OGG，可将副本按下表命名，再把所在目录作为第三个参数。工具只复制匹配的文件，一首时循环，两首以上可随机播放。请勿只改后缀名，也不要把音乐随源码分享。

~~~powershell
node .\prepare.cjs "D:\Games\WHITE ALBUM2 Special Contents" "D:\Games\WHITE ALBUM2" "D:\MyMusic\WA2"
~~~

| 文件 | 壁纸曲名 |
|---|---|
| 001.ogg | 冬の街路樹 |
| 002.ogg | Dear Friends |
| 003.ogg | イルミネーションタウン |
| 004.ogg | 届かない恋 · IC Opening |
| 005.ogg | いつか見た景色 |
| 006.ogg | SLAPSTICK STREET |
| 007.ogg | 穏やかに過ぎゆく時 |
| 008.ogg | 言葉にできない想い |
| 009_B.ogg | あの頃のように |
| 010.ogg | 静かな冬の夜 |
| 011.ogg | 一途な心 |
| 012_B.ogg | 氷の刃 |
| 013.ogg | 本当の、嘘 |
| 014.ogg | WINTER VACATION |
| 015.ogg | 聖夜 |
| 016.ogg | 綺麗で儚いもの |
| 017.ogg | FILL YOU |
| 018.ogg | boy meets girl and girl |
| 019.ogg | WHITE ALBUM · 学園祭 Live |
| 020.ogg | SOUND OF DESTINY · 学園祭 Live |
| 021.ogg | 届かない恋 · 学園祭 Live |
| 022.ogg | Twinkle Snow |
| 023.ogg | Twinkle Snow · Instrumental |
| 024.ogg | Twinkle Snow · Piano Quartet |
| 025.ogg | After All ～綴る想い～ · Game ver. 1 |
| 026.ogg | After All ～綴る想い～ · Instrumental |
| 027.ogg | POWDER SNOW · Piano 2010 |
| 028.ogg | 深愛 |
| 029.ogg | After All ～綴る想い～ |
| 030.ogg | After All ～綴る想い～ · Game ver. 2 |
| 031.ogg | Extended Winter |
| 032.ogg | POWDER SNOW · Guitar solo |
| 033.ogg | POWDER SNOW · Piano · Kazusa |
| 034.ogg | 届かない恋 · Full Version |
| 035.ogg | 届かない恋 · Game ver. 035 |
| 040.ogg | 吐露 |
| 041.ogg | Snowfalls |
| 042.ogg | キャンドルライト |
| 043.ogg | Honesty |
| 044.ogg | Answer · Instrumental |
| 045.ogg | 最後に残るもの |
| 046.ogg | 溶け合う心 |
| 047.ogg | 誰かが傷ついても |
| 050.ogg | 愛する心 · Instrumental |
| 051.ogg | 愛する心 · Music Box |
| 052.ogg | 優しい嘘 · Instrumental |
| 053.ogg | 優しい嘘 · Piano |
| 054.ogg | 時の魔法 · Instrumental |
| 055.ogg | 時の魔法 · Piano |
| 056.ogg | closing · Instrumental |
| 057.ogg | closing · Acoustic Guitar |
| 058.ogg | 心はいつもあなたのそばに · Instrumental |
| 059.ogg | 心はいつもあなたのそばに · Piano |
| 060.ogg | 幸せな記憶 · CC Opening |
| 061.ogg | 優しい嘘 |
| 062.ogg | 愛する心 |
| 063.ogg | 届かない恋 · Coda Opening |
| 064.ogg | 時の魔法 |
| 065.ogg | closing |
| 066.ogg | 心はいつもあなたのそばに |
| 067.ogg | Routes |
| 068.ogg | あなたを想いたい |
| 069.ogg | 届かない恋 · Valentine Live |
| 070.ogg | POWDER SNOW · 弾き語り |
| 071.ogg | 幸せな記憶 · Piano |
| 074.ogg | 届かない恋 · Chiaki |
| 075.ogg | Answer · Game ver. 1 |
| 076.ogg | Answer · Game ver. 2 |
| 077.ogg | Answer · Vocal |
| 078.ogg | 恋のような · Piano |
| 079.ogg | 恋のような |

## 画面与设置

- 每个角色的立绘抽完一轮才重洗，前后两轮不重复，冬马与雪菜按组合抽取。桌面每 8 秒换卡，五人展示完后有 10% 的机会追加一张纪念卡。
- 「自动」在浏览器支持电池接口时跟随充电状态。若拔掉电源后没有变化，可手动选「节能」。无法读取电池状态时按接电处理。
- 接电自动模式在快速翻面时目标为 60 帧，停留和慢速移动时为 30 帧。手动「流畅」全程目标 60 帧，「均衡」跟随引擎上限且不超过 30 帧，「节能」最高 15 帧。实际显示受设备、刷新率与宿主影响。
- 笔记本内屏和外接显示器均可播放。若两屏同时应用了这张壁纸，浏览器能共享播放锁时只会有一份声音。Wallpaper Engine 可能隔离不同显示器的网页环境，遇到双重声音时请在其中一屏的「游戏原声 / OST」选择「关闭」。
- 报错请附 Windows 和 Wallpaper Engine 版本、显示器排列、分辨率、选择的模式和复现步骤。请勿附游戏文件、音频、含剧透的原图或带有个人信息的完整路径。
- 支持横屏、超宽屏、方屏和竖屏，按窗口比例排版，游戏底图沿用原分辨率。源码生成的选择器封面为场景图。
- 改动请保留署名和使用条款。请勿分享生成目录。模板中的 cards.js 控制角色与场景，scene.js 控制动画和电池模式，tracks.js 保存曲名和版本，player.js 管理随机队列与播放进度。修改模板后重新生成即可。
