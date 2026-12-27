# 《冬の記憶》 · WHITE ALBUM 2 五人收藏卡

壁纸制作 [MaxforCherubim](https://github.com/MaxforCherubim)。非官方同人项目，供 Windows 上的 Wallpaper Engine 使用。

[下载源码 ZIP](https://github.com/MaxforCherubim/wa2-winter-cards/archive/refs/heads/main.zip) · [提交问题](https://github.com/MaxforCherubim/wa2-winter-cards/issues/new/choose) · [查看已有反馈](https://github.com/MaxforCherubim/wa2-winter-cards/issues)

五张收藏卡在桌面上翻转。冬马和纱、小木曾雪菜、杉浦小春、和泉千晶和风冈麻理每人三套立绘，场景随服装变化。右上角可以显示本地曲目和播放进度。隐藏纪念卡涉及结局，未通关时建议先关闭。

这份源码只含制作工具和壁纸模板。程序从每位使用者自己持有的《WHITE ALBUM2》本篇和 Special Contents 中读取图片、标志和字形。程序仅以只读方式访问游戏文件，在源码目录下新建独立的个人使用版本，不修改游戏，也不联网下载素材。

**禁止二次分发读取到的游戏数据及其转换结果。请勿将生成的 private-* 目录、含素材的壁纸或游戏文件上传到创意工坊、代码仓库或网盘分享。** 游戏素材权利归 AQUAPLUS 等相关权利人所有。请阅读 [AQUAPLUS 素材使用说明](https://aquaplus.jp/copyright/)。自制代码采用署名、非商用共享条款，见 LICENSE.txt。

## 在本机生成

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

如果已有下表中任意几首可使用的本地 OGG，可将副本按下表命名，再把所在目录作为第三个参数。工具只复制匹配的文件，一首时循环，两首以上可随机播放。请勿只改后缀名，也不要把音乐随源码分享。

~~~powershell
node .\prepare.cjs "D:\Games\WHITE ALBUM2 Special Contents" "D:\Games\WHITE ALBUM2" "D:\MyMusic\WA2"
~~~

| 文件 | 壁纸曲名 |
|---|---|
| 034.ogg | 届かない恋 |
| 071.ogg | 幸せな記憶 Piano |
| 009_B.ogg | あの頃のように |
| 012_B.ogg | 氷の刃 |
| 064.ogg | 時の魔法 |
| 079.ogg | 恋のような |
| 061.ogg | 優しい嘘 |
| 066.ogg | 心はいつもあなたのそばに |

## 画面与设置

- 每位角色三套立绘轮换，冬马与雪菜按组合抽取。桌面每 8 秒换卡，五人展示完后有 10% 的机会追加一张纪念卡。
- 「自动」在浏览器支持电池接口时跟随充电状态。若拔掉电源后没有变化，可手动选「节能」。宿主设置的帧率上限仍然生效。
- 飘雪独立于卡片停留节奏。正常模式目标 25 帧，节能 15 帧，流畅 30 帧。
- 笔记本内屏和外接显示器均可播放。若两屏同时应用了这张壁纸，浏览器能共享播放锁时只会有一份声音。Wallpaper Engine 可能隔离不同显示器的网页环境，遇到双重声音时请在其中一屏的「游戏原声 / OST」选择「关闭」。
- 报错请附 Windows 和 Wallpaper Engine 版本、显示器排列、分辨率、选择的模式和复现步骤。请勿附游戏文件、音频、含剧透的原图或带有个人信息的完整路径。
- 屏幕尺寸决定排版，游戏底图沿用原分辨率。源码生成的选择器封面为场景图。
- 改动请保留署名和使用条款。请勿分享生成目录。模板中的 cards.js 控制角色与场景，scene.js 控制动画和电池模式，player.js 控制曲目与进度。修改模板后重新生成即可。
