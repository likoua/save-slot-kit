# Save Slot Kit · 游戏多槽存档

A dependency-free ES module for browser games.

为浏览器游戏加入多个存档位。损坏或版本不符时保护原档，附可操作的网页示例。

![在第 2 关保存到 01，继续到第 5 关并保存到 02。刷新后读取 01，当前关卡回到 2。](assets/save-slot-kit.png)

在第 2 关保存到 01，继续到第 5 关并保存到 02。刷新后读取 01，当前关卡回到 2。

## 运行演示

**[在线演示（无需安装）](https://likoua.github.io/save-slot-kit/)** · 直接在浏览器体验三个存档槽。演示进度仅保存在当前浏览器，不上传或同步任何游戏存档。

如需离线运行：

在仓库目录运行以下命令，用浏览器打开 [本机演示](http://127.0.0.1:8080/)。ES 模块需要 HTTP 环境。

~~~sh
python -m http.server 8080 --bind 127.0.0.1
~~~

前进到第 2 关，保存到 01，再前进并刷新。读取 01 后应回到第 2 关。用 Node.js 18+ 运行测试：

~~~sh
node --test test.mjs
~~~

## 集成

~~~js
import {createSlots} from './slots.mjs';
const slots = createSlots({
  name: 'my-game', count: 3, version: 1,
  validate: s => Number.isInteger(s.level) && s.level > 0
});
slots.save(1, {level: 2});
console.log(slots.load(1), slots.list());
~~~

槽位从 1 开始。空槽读取返回 null。inspect 和 list 返回 empty、ready、invalid 或 incompatible。损坏和版本不兼容的槽位拒绝读写，迁移或清理由调用方负责。

使用可 JSON 序列化的状态和无副作用的校验函数。默认使用当前站点的 localStorage，也可传入提供同步 getItem、setItem 的 storage。请捕获配额、存储访问和写后核对异常。核对失败不代表已回滚。无跨标签锁，清除站点数据会删除进度。仅适用于本地进度，不保存敏感信息。

## License · 许可

[MIT](LICENSE) © 2026 likoua. 可用于个人与商业项目，允许修改和再分发。复制或分发本软件或其实质性部分时，请保留版权及许可声明。
