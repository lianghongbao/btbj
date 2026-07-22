// ========================================
// 编程笔记 - 示例数据
// ========================================

// 分类数据
const categories = [
    { id: 'go', name: 'Go', icon: '<svg viewBox="0 0 32 32" fill="none" width="24" height="24"><circle cx="16" cy="16" r="14" fill="#00ADD8"/><text x="16" y="22" font-size="14" font-weight="700" text-anchor="middle" fill="#fff">Go</text></svg>', count: 2 },
    { id: 'php', name: 'PHP', icon: '<svg viewBox="0 0 32 32" fill="none" width="24" height="24"><circle cx="16" cy="16" r="14" fill="#777BB4"/><text x="16" y="22" font-size="11" font-weight="700" text-anchor="middle" fill="#fff">PHP</text></svg>', count: 1 },
    { id: 'database', name: '数据库', icon: '<svg viewBox="0 0 32 32" fill="none" width="24" height="24"><circle cx="16" cy="16" r="14" fill="#6366F1"/><text x="16" y="22" font-size="11" font-weight="700" text-anchor="middle" fill="#fff">DB</text></svg>', count: 2 },
    { id: 'container', name: '容器/DevOps', icon: '<svg viewBox="0 0 32 32" fill="none" width="24" height="24"><circle cx="16" cy="16" r="14" fill="#2496ED"/><text x="16" y="22" font-size="11" font-weight="700" text-anchor="middle" fill="#fff">K8s</text></svg>', count: 2 },
    { id: 'middleware', name: '微服务中间件', icon: '<svg viewBox="0 0 32 32" fill="none" width="24" height="24"><circle cx="16" cy="16" r="14" fill="#FF6600"/><text x="16" y="22" font-size="10" font-weight="700" text-anchor="middle" fill="#fff">MQ</text></svg>', count: 4 },
    { id: 'network', name: '网络/认证', icon: '<svg viewBox="0 0 32 32" fill="none" width="24" height="24"><circle cx="16" cy="16" r="14" fill="#10B981"/><path d="M8 20c0-4.4 3.6-8 8-8s8 3.6 8 8M8 12c0 4.4 3.6 8 8 8s8-3.6 8-8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>', count: 2 },
    { id: 'concurrency', name: '并发编程', icon: '<svg viewBox="0 0 32 32" fill="none" width="24" height="24"><circle cx="16" cy="16" r="14" fill="#8B5CF6"/><path d="M12 12v8M16 10v12M20 9v14" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>', count: 1 }
];

// 示例文章数据
const articles = [
    {
        id: 21,
        title: 'Go 核心知识点深度解析',
        visualPath: 'articles/go.html',
        isVisual: true,
        excerpt: 'Go 是 Google 于 2009 年发布的编程语言，设计目标是"简单、高效、并发"。本系列深入讲解 GMP 调度、内存管理、GC 垃圾回收、并发原语等核心知识点。',
        content: `三、内存管理

3.1 内存分配器

Go 使用 TCMalloc 的改进版本，分为三个层次：
- mcache：每个 P 的缓存，存储微小对象（< 32KB）
- mcentral：全局缓存，收集各个规格的 span
- mheap：堆内存，负责大对象分配和 page 管理

3.2 逃逸分析

Go 编译器通过逃逸分析决定变量分配在栈还是堆：
- 栈分配：函数返回后自动回收，开销小
- 堆分配：需要 GC 回收，有额外开销

<pre><code>
func main() {
    // 不逃逸，分配在栈上
    x := 10
    println(x)

    // 可能逃逸，分配在堆上
    return &x  // 警告：x 逃逸到堆
}
</code></pre>

3.3 栈内存管理

Go 采用连续栈（Contiguous Stack）：
- 初始栈大小：2KB
- 最大栈大小：1GB（Go 1.19+ 动态扩展）
- 当栈空间不足时，会扩展到 2 倍大小

四、垃圾回收（GC）

4.1 Go GC 发展历程

Go 1.0：串行标记
Go 1.5：并发标记，三色标记法
Go 1.8：写屏障采用 Dijkstra 混合写屏障
Go 1.12：采用_span_，大幅缩短 STW 时间
Go 1.17：基于残枝的并发 GC
Go 1.21：引入 GO 1.21 的非分代 GC

4.2 三色标记法

<pre><code>
初始状态：所有对象都是白色

第一阶段（标记）：
- 从根对象开始，标记可达对象为灰色
- 灰色对象被扫描后变为黑色
- 重复直到没有灰色对象

第二阶段（清理）：
- 白色对象就是垃圾，可以回收
- 黑色对象是存活对象
</code></pre>

4.3 写屏障

为保证并发 GC 的正确性，Go 使用混合写屏障：
<pre><code>
func writebarrier(slot *unsafe.Pointer, val unsafe.Pointer) {
    *slot = val  // 保持强三色不变性
}
</code></pre>

4.4 GC 触发条件

GC 会在以下条件触发：
- 堆大小达到阈值（默认 100% 增长）
- 定时触发（2 分钟）
- 手动调用 runtime.GC()

4.5 GC 调优参数

<pre><code>
GOGC=100  // 堆增长达到 100% 时触发 GC
GOMEMLIMIT=32GB  // 内存限制

// 查看 GC 日志
GODEBUG=gctrace=1 ./app
</code></pre>

五、并发原语

5.1 sync.Mutex

互斥锁，用于保护共享资源：
<pre><code>
var (
    mu    sync.Mutex
    count int
)

func increment() {
    mu.Lock()
    defer mu.Unlock()
    count++
}
</code></pre>

注意：Lock() 和 Unlock() 要配对，避免死锁。

5.2 sync.RWMutex

读写锁，允许多个读者或单个写者：
<pre><code>
var (
    mu    sync.RWMutex
    data map[string]string
)

func read(key string) string {
    mu.RLock()
    defer mu.RUnlock()
    return data[key]
}

func write(key, value string) {
    mu.Lock()
    defer mu.Unlock()
    data[key] = value
}
</code></pre>

5.3 sync.WaitGroup

等待一组 goroutine 完成：
<pre><code>
func main() {
    var wg sync.WaitGroup
    for i := 0; i < 10; i++ {
        wg.Add(1)
        go func(id int) {
            defer wg.Done()
            fmt.Println("goroutine", id)
        }(i)
    }
    wg.Wait()  // 等待所有 goroutine 完成
}
</code></pre>

5.4 sync.Once

只执行一次的模式：
<pre><code>
var (
    once sync.Once
    connection *Conn
)

func getConnection() *Conn {
    once.Do(func() {
        connection = NewConn()
    })
    return connection
}
</code></pre>

5.5 sync.Cond

条件变量，用于 goroutine 间的等待和通知：
<pre><code>
var (
    cond = sync.NewCond(&sync.Mutex{})
    ready bool
)

func waitReady() {
    cond.L.Lock()
    for !ready {
        cond.Wait()  // 解锁并等待
    }
    cond.L.Unlock()
}

func setReady() {
    cond.L.Lock()
    ready = true
    cond.L.Unlock()
    cond.Signal()  // 通知一个等待者
}
</code></pre>

六、Channel 原理

6.1 Channel 底层结构

Channel 本质是一个环形队列 + 锁 + 发送者/接收者队列：
<pre><code>
type hchan struct {
    qcount   uint    // 队列中的元素数量
    dataqsiz uint    // 环形队列大小
    buf      unsafe.Pointer  // 环形队列缓冲区
    elemsize uint16  // 元素大小
    closed   uint32  // 是否关闭
    recvq    waitq   // 接收者队列
    sendq    waitq   // 发送者队列
    lock     mutex   // 保护所有字段的锁
}
</code></pre>

6.2 无缓冲 vs 有缓冲 Channel

无缓冲 Channel：发送和接收必须同时准备，否则阻塞
<pre><code>
ch := make(chan int)  // 无缓冲
ch <- 1               // 阻塞，直到有 goroutine 接收
</code></pre>

有缓冲 Channel：可以存储一定数量的元素
<pre><code>
ch := make(chan int, 10)  // 缓冲大小 10
ch <- 1                   // 不会阻塞，直到缓冲区满
</code></pre>

6.3 Select 多路复用

Select 用于监听多个 channel 的操作：
<pre><code>
select {
case msg := <-ch1:
    fmt.Println("received from ch1:", msg)
case msg := <-ch2:
    fmt.Println("received from ch2:", msg)
case <-time.After(time.Second):
    fmt.Println("timeout")
default:
    fmt.Println("no data available")
}
</code></pre>

6.4 关闭 Channel

关闭 channel 的原则：
- 发送者关闭 channel，表示不会再发送
- 接收者通过读取判断 channel 是否关闭
- 永远不要关闭已经关闭的 channel

<pre><code>
ch := make(chan int, 10)
close(ch)

v, ok := <-ch  // ok 为 false 表示 channel 已关闭
</code></pre>

七、Slice 底层结构

7.1 Slice 组成

Slice 是一个结构体，包含三个字段：
<pre><code>
type slice struct {
    array unsafe.Pointer  // 底层数组指针
    len   int             // 长度
    cap   int             // 容量
}
</code></pre>

7.2 扩容机制

当 append 超出容量时，会进行扩容：
- 容量 < 1024：2 倍扩容
- 容量 >= 1024：1.25 倍扩容

<pre><code>
s := make([]int, 0, 2)  // len=0, cap=2
s = append(s, 1, 2)      // len=2, cap=2
s = append(s, 3)         // 扩容：cap=4，重新分配
</code></pre>

7.3 切片引用同一底层数组

多个切片可能引用同一个底层数组，修改会影响所有切片：
<pre><code>
a := []int{1, 2, 3, 4, 5}
b := a[1:3]       // b 引用 a 的底层数组
b[0] = 10         // 修改会影响 a，a 变为 [1, 10, 3, 4, 5]
</code></pre>

八、Map 底层结构

8.1 Map 组成

Go 的 map 底层是 hmap 结构：
<pre><code>
type hmap struct {
    count      int
    flags      uint8
    B          uint8    // 桶数量 = 2^B
    noverflow  uint16
    hash0      uint32   // 哈希种子
    buckets    unsafe.Pointer  // 桶数组
    oldbuckets unsafe.Pointer  // 旧桶（用于扩容）
    nevacuate  uintptr
    overflow   *[]*hmap
}
</code></pre>

8.2 桶结构

每个桶可以存储 8 个 key-value 对：
<pre><code>
type bmap struct {
    topbits  [8]uint8   // 哈希值的高 8 位
    keys     [8]keytype
    values   [8]valuetype
    overflow *bmap      // 溢出桶链表
}
</code></pre>

8.3 扩容机制

当负载因子（count / 2^B）超过 6.5 时，会触发双倍扩容：
- 创建一个新的 buckets 数组
- 渐进式地将数据迁移到新桶

8.4 并发安全

Map 不是并发安全的，多个 goroutine 同时读写会导致 panic：
<pre><code>
// 错误：并发不安全
var m = make(map[int]int)
go func() { m[1] = 1 }()
go func() { _ = m[1] }()

// 正确：使用 sync.RWMutex 或 sync.Map
var mu sync.RWMutex
var m = make(map[int]int)
</code></pre>

sync.Map 适用于读多写少场景。

九、Context 机制

9.1 Context 接口

Context 用于在 goroutine 之间传递截止时间、取消信号和请求作用域数据：
<pre><code>
type Context interface {
    Deadline() (deadline time.Time, ok bool)
    Done() <-chan struct{}
    Err() error
    Value(key any) any
}
</code></pre>

9.2 使用示例

<pre><code>
func main() {
    ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
    defer cancel()

    result := make(chan string, 1)
    go func() {
        time.Sleep(2 * time.Second)
        result <- "done"
    }()

    select {
    case res := <-result:
        fmt.Println(res)
    case <-ctx.Done():
        fmt.Println("timeout:", ctx.Err())
    }
}
</code></pre>

十、HTTP 客户端与服务端

10.1 HTTP 服务端

<pre><code>
http.HandleFunc("/hello", func(w http.ResponseWriter, r *http.Request) {
    w.Write([]byte("Hello, World!"))
})

http.ListenAndServe(":8080", nil)
</code></pre>

10.2 HTTP 客户端

<pre><code>
resp, err := http.Get("https://api.example.com/data")
if err != nil {
    log.Fatal(err)
}
defer resp.Body.Close()

body, _ := io.ReadAll(resp.Body)
fmt.Println(string(body))
</code></pre>

10.3 常见面试题

Q：如何理解 Go 的接口？
A：接口是隐式实现，不需要显式声明。零个方法集的接口（如 error）称为空接口，所有类型都实现了空接口。

Q：make 和 new 的区别？
A：make 用于创建 slice、map、channel，返回的是具体类型的引用；new 用于分配内存，返回的是指向零值的指针。

Q：Go 的协程为什么高效？
A：1）调度在用户态完成，开销小；2）使用连续栈，避免了栈帧分配；3）M:N 映射，可以用少量线程支撑大量协程。

面试小贴士：
1. GMP 调度模型是必问内容，要能画图解释
2. GC 垃圾回收机制是高频面试点
3. Channel 底层结构要理解
4. Slice 和 Map 的扩容机制要掌握
5. 并发安全问题是重点`,
        category: 'go',
        categoryName: 'Go',
        tags: ['GMP调度', '内存管理', 'GC回收', 'Channel', 'Slice', 'Map'],
        author: '哈希',
        date: '2026-05-18',
        readTime: '50 分钟',
        views: 0,

    },
    {
        id: 215,
        title: 'Go 面试 100 题精讲',
        visualPath: 'articles/go-interview.html',
        isVisual: true,
        excerpt: '100 道 Go 高频面试题，覆盖基础语法、切片/Map、并发原语、Channel、Context、内存管理与 GC、工程实践。每一题都给出精炼的原理讲解与代码示例。',
        content: `Go 面试 100 题精讲，8 大章节全面梳理：

一、基础语法与类型（Q1 - Q12）
覆盖 make/new、数组切片、map 底层、字符串不可变等基础但高频的面试点。

二、函数、方法与接口（Q13 - Q24）
值/指针接收者、defer 执行顺序、interface 底层结构、类型断言、typed nil 陷阱等。

三、Goroutine 与并发模型（Q25 - Q40）
GMP 调度、抢占机制、栈增长、WaitGroup、Mutex 饥饿模式、原子操作等。

四、Channel 详解（Q41 - Q54）
hchan 结构、无缓冲/有缓冲差异、关闭原则、select 机制、fan-in/fan-out 等。

五、Context（Q55 - Q64）
四种创建方式、传播机制、WithValue 注意事项、超时与 SetDeadline 等。

六、内存管理与 GC（Q65 - Q80）
mcache/mcentral/mheap、sizeclass、逃逸分析、三色标记、写屏障、GOGC 调优等。

七、工程实践与陷阱（Q81 - Q92）
错误处理、init 坑、Go Module、pprof、reflect 替代、unsafe、CGO 代价、泛型实战等。

八、综合实战题（Q93 - Q100）
单例、生产者消费者、超时 HTTP、交替打印、并发限流、LRU、happens-before 内存模型等。`,
        category: 'go',
        categoryName: 'Go',
        tags: ['面试题', '高频题', 'GMP', 'Channel', 'GC', 'Context'],
        author: '哈希',
        date: '2026-06-10',
        readTime: '60 分钟',
        views: 0,

    },
    {
        id: 22,
        title: 'Swoole 核心知识点深度解析',
        visualPath: 'articles/swoole.html',
        isVisual: true,
        excerpt: 'Swoole 是 PHP 的异步、并行、高性能网络通信引擎，提供了协程、异步 I/O、定时器、进程管理等核心功能。本系列深入讲解 Swoole 协程、HTTP 服务器、WebSocket 等核心知识点。',
        content: `<pre><code>
传统 PHP-FPM：
请求1 → 创建进程 → 处理 → 释放进程
请求2 → 创建进程 → 处理 → 释放进程
请求3 → 创建进程 → 处理 → 释放进程

Swoole：
Worker进程常驻 → 处理请求1 → 处理请求2 → 处理请求3...
</code></pre>

二、进程/线程/协程模型

2.1 Master + Manager + Worker 模型

Swoole 采用多进程架构：
<pre><code>
┌─────────────────────────────────────────────┐
│                   Master 进程               │
│         (管理 Reactor 线程、接受连接)         │
└─────────────────────────────────────────────┘
                      │
         ┌────────────┴────────────┐
         │                         │
┌────────┴────────┐         ┌────────┴────────┐
│   Manager 进程  │         │   Manager 进程  │
│   (管理 Worker) │         │   (管理 Worker) │
└────────┬────────┘         └────────┬────────┘
         │                         │
    ┌────┴────┬────┐          ┌────┴────┬────┐
    │Worker   │Worker│        │Worker   │Worker│
    └─────────┴─────┘          └─────────┴─────┘
         (处理业务逻辑)           (处理业务逻辑)
</code></pre>

- **Master 进程**：负责管理 Reactor 线程（I/O 线程），监听端口，接受连接
- **Manager 进程**：管理 Worker 进程，负责 Worker 的创建、退出、重启
- **Worker 进程**：处理实际业务逻辑，在 PHP 环境中运行

2.2 Reactor 模型

Swoole 的 Reactor 线程负责处理 I/O 事件：
<pre><code>
┌────────────────────────────────────────────────┐
│                 Master 进程                     │
│  ┌────────┐  ┌────────┐  ┌────────┐            │
│  │Reactor │  │Reactor │  │Reactor │  ...       │
│  │ 线程1  │  │ 线程2  │  │ 线程3  │            │
│  └────────┘  └────────┘  └────────┘            │
│     │           │           │                   │
│     └───────────┴───────────┘                   │
│                ↓                                 │
│         ┌──────────────┐                        │
│         │   Main Reactor │                       │
│         │   (监听端口)    │                       │
│         └──────────────┘                        │
└────────────────────────────────────────────────┘
</code></pre>

三、EventLoop 事件循环

3.1 事件循环原理

Swoole 的 EventLoop 是基于 epoll/select/kqueue 等 I/O 多路复用机制：
<pre><code>
while (true) {
    // 等待事件发生
    events = epoll_wait(epfd, timeout);

    for (event in events) {
        if (event.type == ACCEPT) {
            // 处理新连接
            accept_conn();
        } else if (event.type == READ) {
            // 处理读事件
            read_data();
        } else if (event.type == WRITE) {
            // 处理写事件
            write_data();
        }
    }
}
</code></pre>

3.2 多路复用选择

- **Linux**：epoll（高性能，边缘触发）
- **BSD/macOS**：kqueue
- **Windows**：select

<pre><code>
选择策略：
- epoll：Linux 高并发首选，支持百万连接
- kqueue：macOS 高性能选择
- select：跨平台兼容，但有 fd 数量限制（1024）
</code></pre>

四、Server 架构

4.1 HTTP 服务器

<pre><code>
use Swoole\Http\Server;
use Swoole\Http\Request;
use Swoole\Http\Response;

$server = new Server('0.0.0.0', 9501);

$server->on('start', function (Server $server) {
    echo "HTTP Server started at http://0.0.0.0:9501\n";
});

$server->on('request', function (Request $request, Response $response) {
    $response->header('Content-Type', 'text/plain');
    $response->end('Hello Swoole!');
});

$server->start();
</code></pre>

4.2 WebSocket 服务器

<pre><code>
use Swoole\WebSocket\Server;

$ws = new WebSocket('0.0.0.0', 9502);

$ws->on('open', function ($ws, $request) {
    echo "WebSocket connection established\n";
});

$ws->on('message', function ($ws, $frame) {
    echo "Received: {$frame->data}\n";
    $ws->push($frame->fd, 'Server received: ' . $frame->data);
});

$ws->on('close', function ($ws, $fd) {
    echo "WebSocket connection closed\n";
});

$ws->start();
</code></pre>

4.3 TCP 服务器

<pre><code>
$tcp = new Swoole\Server('0.0.0.0', 9503);

$tcp->set([
    'worker_num' => 4,
    'max_request' => 10000,
]);

$tcp->on('connect', function ($srv, $fd) {
    echo "TCP Client connected: $fd\n";
});

$tcp->on('receive', function ($srv, $fd, $reactor_id, $data) {
    echo "Received from $fd: $data\n";
    $srv->send($fd, "Server: $data");
});

$tcp->on('close', function ($srv, $fd) {
    echo "TCP Client closed: $fd\n";
});

$tcp->start();
</code></pre>

五、协程编程

5.1 协程基础

Swoole 4.0 引入协程支持，使用 yield 关键字实现协程切换：
<pre><code>
go(function () {
    echo "协程开始\n";

    co::sleep(1);  // 模拟异步操作

    echo "协程结束\n";
});

echo "主进程继续执行\n";
</code></pre>

5.2 协程调度器

协程调度器负责管理协程的创建、调度、销毁：
<pre><code>
┌─────────────────────────────────────┐
│         协程调度器 (Scheduler)        │
├─────────────────────────────────────┤
│  协程1 ──→ 阻塞 ──→ 挂起            │
│  协程2 ──→ 阻塞 ──→ 挂起            │
│  协程3 ──→ 阻塞 ──→ 挂起            │
│  ...                                │
├─────────────────────────────────────┤
│  等待 I/O 完成后，协程重新恢复        │
└─────────────────────────────────────┘
</code></pre>

5.3 协程 Channel

Channel 用于协程间通信：
<pre><code>
$chan = new Swoole\Coroutine\Channel(1);

go(function () use ($chan) {
    echo "协程1 开始\n";
    $data = $chan->pop();  // 阻塞等待
    echo "收到数据: $data\n";
});

go(function () use ($chan) {
    echo "协程2 开始\n";
    co::sleep(1);
    $chan->push('Hello from 协程2');
});
</code></pre>

5.4 协程队列

Swoole 提供了高性能协程队列：
<pre><code>
$queue = new Swoole\Coroutine\Queue();

go(function () use ($queue) {
    for ($i = 0; $i < 10; $i++) {
        $queue->push($i);
    }
});

go(function () use ($queue) {
    while (!$queue->isEmpty()) {
        $data = $queue->pop();
        echo "消费: $data\n";
    }
});
</code></pre>

六、异步 I/O

6.1 异步 vs 同步

<pre><code>
同步：发起请求 → 等待返回 → 处理结果（阻塞）
异步：发起请求 → 立即返回 → 等待回调 → 处理结果（非阻塞）

同步示例：
$result = $redis->get('key');  // 等待返回

异步示例：
$redis->get('key', function ($result) {
    // 回调处理
});
</code></pre>

6.2 异步文件 I/O

<pre><code>
go(function () {
    $content = co::readFile('/path/to/file.txt');
    echo "文件内容: $content\n";
});

go(function () {
    co::writeFile('/path/to/file.txt', 'Hello Swoole');
});
</code></pre>

6.3 异步 MySQL

<pre><code>
go(function () {
    $mysql = new Swoole\Coroutine\MySQL;

    $mysql->connect([
        'host' => '127.0.0.1',
        'port' => 3306,
        'user' => 'root',
        'password' => 'password',
        'database' => 'test',
    ]);

    $result = $mysql->query('SELECT * FROM users LIMIT 10');
    var_dump($result);
});
</code></pre>

6.4 异步 Redis

<pre><code>
go(function () {
    $redis = new Swoole\Coroutine\Redis;

    $redis->connect('127.0.0.1', 6379);

    $redis->set('key', 'value');
    $value = $redis->get('key');

    echo "Redis value: $value\n";
});
</code></pre>

6.5 异步 HTTP 客户端

<pre><code>
go(function () {
    $http = new Swoole\Coroutine\Http\Client('api.example.com', 80);

    $http->get('/users');
    $body = $http->body;

    echo "Response: $body\n";
});
</code></pre>

七、内存管理

7.1 内存池

Swoole 使用内存池减少内存分配开销：
<pre><code>
┌─────────────────────────────────────┐
│           内存池 (Memory Pool)       │
├─────────────────────────────────────┤
│  预分配大块内存                       │
│  按需切割分配                         │
│  减少系统调用                         │
└─────────────────────────────────────┘
</code></pre>

7.2 进程间通信

进程间通信方式：
- **Pipe 管道**：用于 Master 与 Worker 通信
- **MessageQueue 消息队列**：异步任务排队
- **Semaphore 信号量**：进程同步
- **共享内存**：高速数据共享

7.3 内存清理

<pre><code>
$server->on('WorkerExit', function ($server) {
    // 清理 Worker 进程内存
    gc_memcache_caches();
});
</code></pre>

八、进程管理

8.1 Worker 进程

Worker 进程数量配置：
<pre><code>
$server->set([
    'worker_num' => 4,          // Worker 进程数
    'task_worker_num' => 2,     // Task Worker 进程数
    'max_request' => 10000,     // Worker 处理请求数达到后重启
    'max_conn' => 10000,        // 最大连接数
]);
</code></pre>

8.2 Task 任务

Task 用于异步耗时任务：
<pre><code>
$server->on('request', function ($request, $response) {
    // 投递任务到 Task Worker
    $server->task('task data', -1, function ($server, $task_id, $data) {
        echo "Task completed: $data\n";
    });
});

$server->on('task', function ($server, $task_id, $reactor_id, $data) {
    // 处理耗时任务
    sleep(1);
    return 'result';
});

$server->on('finish', function ($server, $task_id, $data) {
    echo "Task finished: $data\n";
});
</code></pre>

8.3 进程信号处理

<pre><code>
Swoole\Process::signal(SIGTERM, function () {
    echo "收到 SIGTERM 信号，优雅退出\n";
    Server::getInstance()->shutdown();
});
</code></pre>

九、常见面试题

Q：Swoole 为什么性能高？
A：1）基于 Reactor 模型，异步非阻塞；2）Worker 常驻内存，避免重复创建开销；3）协程切换开销极小；4）内存池减少系统调用。

Q：进程和线程的区别？
A：进程是资源分配的基本单位，线程是 CPU 调度的基本单位。进程有独立地址空间，线程共享进程资源。

Q：协程和线程的区别？
A：线程由 OS 调度，协程由程序自己调度。协程切换在用户态完成，开销远小于线程切换。

Q：Swoole 的 Reactor 模型是什么？
A：Reactor 负责监听 I/O 事件，当事件就绪时调用回调处理。Swoole 的 Master 进程包含多个 Reactor 线程，每个 Reactor 处理一部分连接。

Q：如何保证 Swoole 服务的高可用？
A：1）配置 Worker 自动重启（max_request）；2）使用 Manager 管理 Worker；3）监控进程状态；4）配置 panic 自动重启。

面试小贴士：
1. 熟练掌握 Server 的三种类型（HTTP/WebSocket/TCP）
2. 理解进程/线程/协程模型的区别
3. 掌握协程的创建和调度原理
4. 了解异步 I/O 的实现方式
5. 理解 Task 任务的异步处理流程`,
        category: 'php',
        categoryName: 'PHP',
        tags: ['协程', 'Reactor', '异步IO', 'HTTP服务器', 'WebSocket', '进程管理'],
        author: '哈希',
        date: '2026-05-19',
        readTime: '55 分钟',
        views: 0,

    },
    {
        id: 14,
        title: 'MySQL 高频面试题精讲',
        visualPath: 'articles/mysql.html',
        isVisual: true,
        excerpt: 'MySQL 是最流行的关系型数据库之一，本系列深入讲解索引原理、B+Tree、事务隔离级别、MVCC、锁机制等高频面试知识点，配有可视化图表帮助理解。',
        content: `小时候玩过积木吗？两种不同玩法：
MyISAM 像传统积木——每块积木独立摆放，你想找哪块直接拿，但占地面积大。
InnoDB 像磁力积木——块与块吸附加在一起，节省空间，而且支持拼合（事务），还能自动修复。

举例：
<pre><code>
-- 创建表，默认 InnoDB
CREATE TABLE t1 (id INT) ENGINE=InnoDB;

-- MyISAM 特点
-- 1. 不支持事务，出错就出错，数据可能不完整
-- 2. 支持全文索引
-- 3. 表级锁，并发写入慢
-- InnoDB 特点
-- 1. 支持事务，出错可以回滚，数据完整
-- 2. 行级锁，高并发性能好
-- 3. 崩溃自动恢复
</code></pre>

2.2 为什么 MySQL 8.0 默认 InnoDB？
就像手机厂商默认用锂电池一样，因为 InnoDB 更适合现代场景：- 你网购下单，付款成功但发货状态更新失败，事务回滚，数据不错乱
- 很多人同时买同一件商品，行级锁保证不超卖
- 突然断电重启，InnoDB 自动恢复数据

三、索引

3.1 什么是索引？
想象一本《新华字典》，它有一项"拼音索引"，你查"编"字：
- 不用翻完整本字典
- 直接按拼音"bian"找到页码
- 快速定位目标
数据库索引就是这个原理。不用扫描全表，通过索引快速找到数据。
3.2 B+Tree 结构原理

MySQL 的索引是一种叫 B+Tree 的数据结构。把它想象成一棵树：- 树干是索引页，存储指向下一个页的指针
- 树枝越来越细，分支越来越多- 叶子节点是最细的小枝，存储实际数据
B+Tree 的特点：
- 只有叶子节点存数据，非叶子节点只存指针
- 叶子节点之间用链表连接，范围查询特别快- 树高通常只有3-4层，即使数据量上亿，查询也只需3-4次磁盘IO

举例：一棵B+Tree存储2000万条数据，树高3层，第一层120个索引页，第二层1200个，第三层12000个叶子节点，每个叶子节点存1666条数据。
3.3 聚簇索引 vs 非聚簇索引

聚簇索引：数据和索引存储在一起，就像新华字典按拼音排序，字和解释都在同一页。InnoDB的主键索引就是聚簇索引，叶子节点存储完整行数据。
非聚簇索引（二级索引）：索引和数据分开存储，就像字词典按部首查字，告你"页码"，然后你还得翻到那一页才能看到内容。查询非主键字段时，先在二级索引找到主键值，再回表查主键索引。

举例：
<pre><code>
CREATE TABLE users (
    id INT PRIMARY KEY,  -- 聚簇索引，叶子节点存整行数据
    name VARCHAR(20),
    age INT,
    email VARCHAR(50),
    INDEX idx_name (name)  -- 非聚簇索引，叶子节点存主键值);

SELECT * FROM users WHERE name = '张三';
-- 1. 先在 idx_name 索引找到'张三'对应的id = 5
-- 2. 再根据id = 5回表查聚簇索引，拿完整行数据
</code></pre>

3.4 最左前缀原则

联合索引就像一排抽屉：
<pre><code>
INDEX idx_name_age (name, age)
</code></pre>

抽屉排列：第1格放name，第2格放age，第3格放...（还没有）
查询优化：- WHERE name = '张三' → 用第1格，能命中索引- WHERE name = '张三' AND age = 25 → 用第1、2格，能命中索引- WHERE age = 25 → 跳过第1格，不能用索引- WHERE name LIKE '张?' → 能用，但后面不能用- WHERE name LIKE '%三' → 不能用（%在前面）

举例：
<pre><code>
-- 建一个联合索引
CREATE INDEX idx_a_b_c ON orders(a, b, c);

-- 这些能用到索引：
SELECT * FROM orders WHERE a = 1;           -- 用第1格
SELECT * FROM orders WHERE a = 1 AND b = 2;  -- 用第1、2格
SELECT * FROM orders WHERE a = 1 AND b = 2 AND c = 3;  -- 用全部
-- 这些不能用到索引：
SELECT * FROM orders WHERE b = 2;           -- 跳过第1格
SELECT * FROM orders WHERE c = 3;           -- 跳过前两格
SELECT * FROM orders WHERE b = 2 AND c = 3; -- 跳过第1格
-- 范围查询后面的列用不到索引
SELECT * FROM orders WHERE a = 1 AND b > 2 AND c = 3;
-- 只能用 a 和 b，c 用不到（因为 b 是范围查询）
</code></pre>

四、事务与隔离级别

4.1 ACID 特性
事务就像一次完美的网购经历：
原子性（A）：下单、付款、发货是一个整体。付款失败，整个订单取消，不会出现"钱付了但没下单"的水货。
一致性（C）：交易前后，你的钱和商家的货总数不变。不存在钱消失或凭空多出钱。
隔离性（I）：你和其他人同时下单，互不影响。就像ATM机，多个人同时取钱，不会出现重复扣款。
持久性（D）：付款成功，系统崩溃重启后，你的订单依然存在。不会因断电订单就消失了。
4.2 四种隔离级别

从低到高：
读未提交（READ UNCOMMITTED）：就像你在群里发消息，对方还没"接收"，就已经看到你发的消息了。最低级别，可能读到脏数据。
读已提交（READ COMMITTED）：对方必须"接收"才能看到你发的。但每次刷新，看到的可能不一样（不可重复读）。
可重复读（REPEATABLE READ）：你发的消息，对方无论刷新多少次，看到的内容都一样。MySQL InnoDB 默认级别。
串行化（SERIALIZABLE）：所有事务排队执行，一个完了才执行下一个。最高级别，但并发性能最差。
举例：
<pre><code>
-- 事务 A
UPDATE account SET balance = balance - 1000 WHERE id = 1;  -- 余额变成 9000
-- 此时还没提交

-- 事务 B
SELECT balance FROM account WHERE id = 1;  -- 读到 9000（脏数据！）

-- 事务 A 回滚
ROLLBACK;  -- 余额恢复成10000

-- 事务 B 读到的9000是"脏"的，实际根本不存在
</code></pre>

五、锁机制

5.1 InnoDB 锁类型
行级锁：只锁住你修改的那一行，其他人的操作不受影响。就像你占用了一个停车位，别人可以停旁边。
表级锁：锁住整张表。就像你包场了，别人都不能进。
举例：
<pre><code>
-- 行级锁（默认）
BEGIN;
UPDATE users SET age = 30 WHERE id = 1;  -- 只锁id=1这行
-- 其他人的 UPDATE users SET age = 25 WHERE id = 2; 可以正常执行

COMMIT;  -- 释放锁
</code></pre>

5.2 间隙锁
假设有数据：id = 1, 3, 5
当你执行 UPDATE users SET name = 'test' WHERE id = 4 时，间隙锁会锁定 (3, 5) 这个区间，防止其他事务插入id = 4的新记录。
5.3 死锁

死锁就像两个小孩抢玩具：
- 小明拿着变形金刚，要借擎天柱
- 小红拿着擎天柱，要借变形金刚- 两个人都不放手，就卡住了

解决死锁：- 超时自动回滚（MySQL 默认 50 秒）
- 检测到死锁立即回滚代价最小的事务
- 代码层面：按固定顺序获取锁

六、日志系统

6.1 redo log vs binlog
redo log（WAL 日志）：InnoDB 的"记账本"。每次修改数据，先记到redo log，然后才真正写入磁盘。如果突然断电，从redo log恢复没写完的数据。物理日志，循环写，占用空间固定。
binlog（归档日志）：MySQL Server 层的"历史记录"。记录所有数据变更，用于主从复制和数据恢复。逻辑日志，一直追加写。
举例：你转1000块钱，从账户 A 转到账户 B：
1. 写redo log："A 账户 -1000，B 账户 +1000"，状态prepare
2. 扣款，更新 A 余额
3. 到账，更新 B 余额
4. 写binlog："A 账户 -1000，B 账户 +1000"
5. 写redo log，状态设为commit

6.2 两阶段提交
为什么要两阶段提交：
假设没有两阶段提交：
- 先写redo log后写binlog，binlog写完但redo log没写完，主从数据不一致- 先写binlog后写redo log，redo log写完但binlog没写完，主从数据不一致
两阶段提交保证了两日志的一致性：
prepare 阶段：写redo log，状态设为prepare
commit 阶段：写binlog，再把redo log设为commit

如果中间崩溃，数据库重启时检测：
- redo log 状态是prepare且binlog有记录→提交
- redo log 状态是prepare但binlog没记录→回滚

七、MVCC 原理

7.1 什么是 MVCC？
MVCC = Multi-Version Concurrent Control（多版本并发控制）
就像同一个文档有多个历史版本，你可以看到过去的某个时间点的内容。
InnoDB 为每一行数据加了三个"隐藏字段"：- DB_TRX_ID：最近修改的事务 ID
- DB_ROLL_PTR：回滚指针，指向undo log
- DB_ROW_ID：隐藏主键（如果没有显式主键）
7.2 Read View 工作机制

READ COMMITTED：每次SELECT都生成一个新的Read View，能看到其他已提交事务的修改。
REPEATABLE READ：事务第一次SELECT时生成Read View，后续所有SELECT都用同一个Read View，看不到其他事务在本事务开始后的修改。
举例：
<pre><code>
-- 假设 balance = 1000

-- 事务 A：UPDATE account SET balance = balance + 500 WHERE id = 1;  -- 不提交
-- 事务 B（READ COMMITTED）：
SELECT balance FROM account WHERE id = 1;  -- 读到 1000（其他事务未提交的不算）
-- 事务 A 提交后
SELECT balance FROM account WHERE id = 1;  -- 读到 1500（已提交）
-- 事务 C（REPEATABLE READ）：
SELECT balance FROM account WHERE id = 1;  -- 读到 1000
-- 事务 A 提交后
SELECT balance FROM account WHERE id = 1;  -- 还是 1000（同一个Read View）
COMMIT;  -- 事务 C 结束后
SELECT balance FROM account WHERE id = 1;  -- 才能读到 1500
</code></pre>

八、SQL 优化

8.1 定位慢SQL

方法一：开启慢查询日志
<pre><code>
-- 查看慢查询是否开启
SHOW VARIABLES LIKE 'slow_query_log';

-- 开启慢查询日志
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;  -- 超过 2 秒记录@@@

方法二：使用 EXPLAIN 分析
</code></pre>
EXPLAIN SELECT * FROM users WHERE name = '张三';
-- type 列：从好到差 system > const > eq_ref > ref > range > index > ALL
-- key 列：实际用到的索引-- rows 列：扫描行数，越少越好@@@

8.2 索引失效场景

场景1：使用函数@@@
-- 索引失效
SELECT * FROM users WHERE YEAR(created_at) = 2024;

-- 正确写法
SELECT * FROM users WHERE created_at >= '2024-01-01' AND created_at < '2025-01-01';
<pre><code>

场景2：隐式类型转换@@@
-- phone 是 VARCHAR 类型
-- 索引失效（字符串转数字）
SELECT * FROM users WHERE phone = 13800138000;

-- 正确写法
SELECT * FROM users WHERE phone = '13800138000';
</code></pre>

场景3：LIKE 以 % 开头@@@
-- 索引失效
SELECT * FROM users WHERE name LIKE '%三';

-- 正确写法（%在后面）
SELECT * FROM users WHERE name LIKE '张%';
<pre><code>

场景4：OR 条件@@@
-- OR 两边都没建索引，失效
SELECT * FROM users WHERE name = '张三' OR age = 25;

-- 正确写法（或者用UNION）
SELECT * FROM users WHERE name = '张三'
UNION ALL
SELECT * FROM users WHERE age = 25;
</code></pre>

九、主从复制

9.1 主从复制原理
就像老师发作业给多个课代表：
1. 老师（主库）把作业（binlog）交给课代表（从库）
2. 课代表收到后抄一遍到自己本子上（relay log）3. 课代表按照本子上的内容帮同学订正作业（重放SQL）
具体流程：1. 主库dump线程读取binlog，发送给从库
2. 从库I/O线程接收binlog，写入relay log
3. 从库SQL线程读取relay log，执行SQL

9.2 主从延迟原因

- 从库慢（机器性能差）
- 从库压力大（查询太多）- 大事务（一次性更新太多数据）
- 长事务（开启后一直没提交）

十、分库分表

10.1 什么时候需要分库分表？

- 单表数据超过 1000 万- 单库 QPS 超过 1 万- 磁盘空间不足

10.2 垂直拆分

垂直分表：把大字段拆出去
<pre><code>
-- 之前
users(id, name, age, phone, address, description, avatar, resume)

-- 之后
users(id, name, age, phone)  -- 常用字段
user_extras(id, description, avatar, resume)  -- 大字段@@@

垂直分库：按业务拆分
- 订单库、用户库、商品库分离
- 不同库放不同服务器
10.3 水平拆分

按数据范围或哈希分：
</code></pre>
-- 按 ID 取模分到 4 张表
users_0, users_1, users_2, users_3

-- 路由规则
table_index = user_id % 4
SELECT * FROM users WHERE id = 7;  -- 去 users_3 查@@@

十一、场景题

11.1 乐观锁 vs 悲观锁
悲观锁：先锁定再干活
<pre><code>
BEGIN;
SELECT * FROM account WHERE id = 1 FOR UPDATE;  -- 锁定这行
UPDATE account SET balance = balance - 1000 WHERE id = 1;
COMMIT;  -- 释放锁@@@

乐观锁：最后再检查@@@
-- 假设当前 version = 5
SELECT id, balance, version FROM account WHERE id = 1;
-- 返回 balance=1000, version=5

UPDATE account
SET balance = balance - 1000, version = version + 1
WHERE id = 1 AND version = 5;

-- 如果 version 变了（被其他事务改了），这条 SQL 影响 0 行，需要重试@@@

11.2 大数据量分页优化

</code></pre>
-- 低效：OFFSET 太大
SELECT * FROM orders ORDER BY id LIMIT 1000000, 10;
-- 需要扫描 1000010 行，只返回 10 行
-- 高效：基于主键扫描
SELECT * FROM orders
WHERE id > (SELECT id FROM orders ORDER BY id LIMIT 1000000, 1)
ORDER BY id LIMIT 10;
-- 先定位第 1000000 条，然后只取 10 行@@@

十二、MySQL 8.0 新特性
- 数据字典统一：不再有 .frm 文件
- 原子 DDL：DROP TABLE 失败自动回滚
- 隐藏索引：优化器可以忽略但不打扫描
- 降序索引：真正逆序存储，不用filesort
- 窗口函数：ROW_NUMBER()、RANK()、LAG()、LEAD()
- CTE：WITH 子句，支持递归查询
- 默认字符集：utf8mb4

面试小贴士：
1. 理解原理比背答案更重要2. InnoDB vs MyISAM、索引原理、事务隔离级别是必问基础题3. 准备几个生产环境的实际案例4. 能画图就画图，面试官喜欢看图`,
        category: 'database',
        categoryName: '数据库',
        tags: ['B+Tree', '索引', '事务', 'MVCC', '锁机制', 'InnoDB'],
        author: '哈希',
        date: '2026-05-15',
        readTime: '45 分钟',
        views: 168,

    },
    {
        id: 17,
        title: '深度解析 Redis',
        visualPath: 'articles/redis.html',
        isVisual: true,
        excerpt: 'Redis 是内存存储，MySQL 是磁盘存储。Redis 适合缓存高频访问数据，MySQL 适合持久化存储和复杂查询。',
        content: `Redis 是内存存储，MySQL 是磁盘存储。Redis 适合缓存高频访问数据，MySQL 适合持久化存储和复杂查询。

二、数据类型

Redis 支持 8 种数据类型：string、list、hash、set、zset、bitmap、hyperloglog、geospatial。

三、持久化

RDB 是定时快照，通过 fork 子进程将内存数据写入磁盘。AOF 记录每次写操作，以日志形式追加保存。

四、过期策略

Redis 采用惰性删除 + 定期删除组合策略。内存不足时触发淘汰策略：noeviction、allkeys-lru、volatile-lru 等。

五、缓存问题

三大缓存问题：缓存穿透（大量请求查不存在的数据）、缓存击穿（热点 key 过期瞬间）、缓存雪崩（大量 key 同时过期或 Redis 宕机）。

六、主从复制

主从复制通过将数据同步到多个从节点来提高数据安全性。哨兵用于监控主从节点，当主节点宕机时自动选举新主节点。

七、Redis Cluster

Redis Cluster 采用哈希槽（16384 个槽）来实现数据分片，每个节点负责一部分槽。

八、分布式锁

分布式锁需要满足：互斥性、防死锁、可重入。使用 SET NX EX 获取锁，Lua 脚本释放锁保证原子性。

面试小贴士：
1. 理解 Redis 8 种数据类型及适用场景
2. 掌握 RDB 和 AOF 持久化原理及优缺点
3. 理解三大缓存问题：穿透、击穿、雪崩
4. 了解 Redis 底层数据结构（SDS、跳表等）`,

        category: 'database',
        categoryName: '数据库',
        tags: ['Redis', '缓存', 'NoSQL', '分布式锁', '持久化'],
        author: '哈希',
        date: '2026-05-18',
        readTime: '40 分钟',
        views: 0,

    },
    {
        id: 15,
        title: '深度解析七层网络模型与 TCP/IP',
        visualPath: 'articles/network.html',
        isVisual: true,
        excerpt: '本文图文并茂地深入讲解 OSI 七层模型和 TCP/IP 四层模型，包含每层设备的详解、三次握手与四次挥手、粘包处理等核心知识点，配有可视化图表帮助理解。',
        content: `计算机网络是 IT 行业的基础，而 OSI 七层模型和 TCP/IP 协议栈是理解网络通信的核心。本系列通过生活化类比和实战案例，让你彻底掌握网络协议的工作原理。

一、OSI 七层模型

想象你寄快递的完整流程：
1. 应用层：写信封，写收件人地址（HTTP、FTP、SMTP）
2. 表示层：把信装进信封，密封（SSL/TLS、JPEG、PNG）
3. 会话层：和快递公司建立发货会话（TCP会话管理）
4. 传输层：选择快递公司（顺丰/圆通），给你单号（TCP/UDP）
5. 网络层：快递公司揽收，生成物流单号（IP、路由器）
6. 数据链路层：快递网点之间的运输（MAC地址、交换机）
7. 物理层：实际的飞机、汽车、轮船运输（电信号、光信号）

二、TCP/IP 四层模型

OSI 是理论模型，实际用的是 TCP/IP 四层：
- 应用层：对应 OSI 的应用层 + 表示层 + 会话层（HTTP、FTP、DNS）
- 传输层：对应 OSI 的传输层（TCP、UDP）
- 网络层：对应 OSI 的网络层（IP、ICMP）
- 网络接口层：对应 OSI 的数据链路层 + 物理层（以太网、WiFi）

三、各层设备与协议

<pre><code>
OSI七层          TCP/IP四层        典型设备         典型协议
─────────────────────────────────────────────────────────
应用层           应用层            网关              HTTP、FTP、SMTP、DNS
表示层           应用层            网关              SSL/TLS、JPEG、PNG
会话层           应用层            网关              NetBIOS、RPC
传输层           传输层            防火墙            TCP、UDP
网络层           网络层            路由器            IP、ICMP、OSPF、BGP
数据链路层       网络接口层        交换机、网桥      Ethernet、PPP、VLAN
物理层           网络接口层        集线器、光纤      光信号、电信号
</code></pre>

四、三次握手详解

三次握手就像打电话：
1. 客户端发送 SYN：我准备好了（SYN=1, seq=x）
2. 服务端发送 SYN+ACK：我也可以，你听得到吗？（SYN=1, ACK=1, seq=y, ack=x+1）
3. 客户端发送 ACK：我听得到，开始通话吧（ACK=1, seq=x+1, ack=y+1）

<pre><code>
客户端                                    服务端
   │                                        │
   │  ──── SYN=1, seq=x ──────►            │  第一次握手：客户端发送SYN
   │                                        │
   │  ◄──── SYN=1, ACK=1, seq=y, ack=x+1 ──│  第二次握手：服务端返回SYN+ACK
   │                                        │
   │  ──── ACK=1, seq=x+1, ack=y+1 ────►   │  第三次握手：客户端发送ACK
   │                                        │
   │          连接建立完成                   │
   │                                        │
</code></pre>

为什么需要三次？
- 第一次握手：服务端确认"客户端能发"
- 第二次握手：客户端确认"服务端能收能发"
- 第三次握手：服务端确认"客户端能收"

三次握手能避免历史分节的连接问题。比如网络拥堵导致一个旧SYN到达服务端，服务端返回ACK后，客户端发现不是自己要的状态，会发送RST断开。

五、四次挥手详解

四次挥手像挂电话：
1. 客户端发送 FIN：我说完了（FIN=1, seq=u）
2. 服务端发送 ACK：收到，但我可能还有数据要发（ACK=1, seq=v, ack=u+1）
3. 服务端发送 FIN：我也说完了（FIN=1, seq=w）
4. 客户端发送 ACK：收到，连接关闭（ACK=1, seq=u+1, ack=w+1）

<pre><code>
客户端                                    服务端
   │                                        │
   │  ──── FIN=1, seq=u ──────►            │  第一次挥手：客户端发送FIN
   │                                        │
   │  ◄──── ACK=1, seq=v, ack=u+1 ──│      │  第二次挥手：服务端返回ACK
   │                                        │
   │         (服务端可能还在传输数据)          │
   │                                        │
   │  ◄──── FIN=1, seq=w ──────────│      │  第三次挥手：服务端发送FIN
   │                                        │
   │  ──── ACK=1, seq=u+1, ack=w+1 ──►   │  第四次挥手：客户端发送ACK
   │                                        │
   │          等待 2MSL 后关闭               │
   │                                        │
</code></pre>

为什么需要四次？
因为 TCP 是全双工通信，每个方向都需要单独关闭。第二次和第三次挥手之间，服务端可能还在发送数据。

六、2MSL 等待时间

MSL（Maximum Segment Lifetime）是最长分节生命周期，通常是 60 秒或 120 秒。
客户端发送最后一个 ACK 后，需要等待 2MSL：
- 确保服务端收到 ACK（如果丢失，服务端会重发 FIN）
- 避免旧连接的迷路分节影响新连接

<pre><code>
Client                                                      Server
   │                                                          │
   │  ──── FIN ──────►                                       │
   │                                                          │
   │  ◄──── ACK ────                                        │
   │                                                          │
   │  (Client 进入 TIME_WAIT，等待 2MSL)                      │
   │                                                          │
</code></pre>

七、TCP 可靠传输原理

确认应答机制：
每发送一个数据 segment，接收方都要返回一个 ACK。如果发送方在 RTO（Retransmission Timeout）内没收到 ACK，就重传数据。

滑动窗口：
为了提高效率，发送方可以一次发送多个 segment，不需要等每个 ACK。窗口大小决定了不等待 ACK 能发送多少数据。

<pre><code>
发送窗口示意：

已发送并收到 ACK │ 已发送未收到 ACK │ 可以发送 │ 窗口外
[    0-1000    ][   1001-2000   ][2001-3000][  3000+  ]
                ↑
            发送指针

当 ACK 收到后，窗口向前滑动
</code></pre>

八、拥塞控制

慢启动：开始时 cwnd = 1，每收到一个 ACK，cwnd += 1。所以 cwnd 是指数增长：1, 2, 4, 8, 16...
当 cwnd 达到 ssthresh（慢启动阈值）时，进入拥塞避免。

拥塞避免：每收到一个 ACK，cwnd += 1/cwnd。所以 cwnd 是线性增长。

快速重传：当收到 3 个重复 ACK，说明 segment 丢失，立即重传丢失的 segment，不等待超时。

快速恢复：当快速重传后，进入快速恢复，cwnd 设为 ssthresh + 3。

九、粘包与拆包

TCP 是字节流协议，不保存消息边界，所以会产生粘包和拆包问题。

粘包：一个 segment 包含多个完整消息，或一个消息分散在多个 segment。

拆包：一个消息被拆成多个 segment。

解决方案：
<pre><code>
1. 固定长度：
   每个消息都是固定长度，如 100 字节。不够补空格。

2. 分隔符：
   消息之间用特殊分隔符，如 \\n。

3. 消息长度 + 消息内容：
   前 4 字节表示消息长度，后面是实际内容。
   [Length][Content]
    4字节    N字节
</code></pre>

十、UDP vs TCP

UDP 是非面向连接的协议，就像寄平信，不保证可靠传输。

<pre><code>
对比项          TCP                          UDP
──────────────────────────────────────────────────
连接性         面向连接                      无连接
可靠性         可靠传输                      不可靠
效率           低（需确认、重传）              高（无需确认）
应用场景       文件传输、网页、邮件           视频通话、DNS、直播
首部大小       20-60 字节                    8 字节
</code></pre>

十一、网络抓包分析

使用 Wireshark 抓包分析 TCP 三次握手：
<pre><code>
tcpdump -i eth0 -w capture.pcap host 192.168.1.100 and port 80

# 三次握手
Frame 1: SYN seq=0
Frame 2: SYN+ACK seq=0 ack=1
Frame 3: ACK seq=1 ack=1
</code></pre>

面试小贴士：
1. 能够画出 OSI 七层和 TCP/IP 四层的对应关系
2. 解释清楚三次握手和四次挥手的原因
3. 理解滑动窗口和拥塞控制的工作原理
4. 了解粘包问题的原因和解决方案
5. 能用手绘图解释各个协议的工作流程`,
        category: 'network',
        categoryName: '计算机网络',
        tags: ['OSI七层', 'TCP三次握手', '四次挥手', '粘包', 'IP', 'HTTP'],
        author: '哈希',
        date: '2026-05-18',
        readTime: '35 分钟',
        views: 0,

    },
    {
        id: 18,
        title: 'Docker 容器化部署最佳实践',
        visualPath: 'articles/docker.html',
        isVisual: true,
        excerpt: 'Docker 是一个开源的容器化平台，提供了容器、镜像、仓库等核心概念。本系列深入讲解 Docker 架构、镜像构建、容器管理、网络配置、数据持久化等核心知识点。',
        content: `镜像：只读模板，包含应用和运行环境
容器：镜像的运行实例，是隔离的执行环境
仓库：存储和分发镜像的服务，如 Docker Hub
Dockerfile：描述镜像构建步骤的配置文件

二、核心原理

2.1 Namespaces 命名空间

命名空间提供了进程级别的隔离：
PID：容器内有独立的进程号
NET：容器有独立的网络协议栈
IPC：容器有独立的共享内存
UTS：容器有独立的主机名
MOUNT：容器有独立的文件系统视图
USER：容器有独立的用户映射

2.2 Cgroups 控制组

Cgroups 限制和隔离进程组的资源使用（CPU、内存、I/O 等）。

2.3 UnionFS 联合文件系统

UnionFS 允许文件系统的多层叠加，实现镜像的高效存储和写时复制。

三、镜像管理

3.1 Dockerfile 最佳实践

使用多阶段构建：编译环境和运行环境分离
合并 RUN 指令：减少镜像层数
使用 .dockerignore：排除不需要的文件
选择合适的基础镜像：alpine、slim 体积更小

3.2 多阶段构建示例

<pre><code>
# 第一阶段：构建
FROM golang:1.20 AS builder
WORKDIR /app
RUN go build -o myapp

# 第二阶段：运行
FROM alpine:latest
COPY --from=builder /app/myapp .
CMD ["./myapp"]
# 最终镜像只有几MB！
</code></pre>

四、容器操作

4.1 生命周期

Created → Running → Stopped → Removed

4.2 常用命令

<pre><code>
docker run -d -p 8080:80 --name myapp nginx
docker ps
docker exec -it mycontainer /bin/bash
docker stop mycontainer
docker rm mycontainer
</code></pre>

五、网络

5.1 网络模式

bridge：默认模式，容器连接虚拟网桥
host：容器直接使用宿主机网络
overlay：跨主机容器通信

5.2 容器间通信

通过 Docker 网络，同一网络容器可通过容器名互相访问。

六、数据管理

6.1 数据挂载类型

绑定挂载：挂载宿主机目录
卷（Volumes）：由 Docker 管理，更安全
tmpfs：挂载为内存文件系统

6.2 数据持久化

<pre><code>
# MySQL 数据持久化
docker run -v mysql-data:/var/lib/mysql mysql:8.0
</code></pre>

七、Docker Compose

Docker Compose 用于定义和运行多容器应用。

<pre><code>
version: '3.8'
services:
  web:
    build: .
    ports:
      - "8080:80"
    depends_on:
      - db
  db:
    image: mysql:8.0
</code></pre>

八、面试重点

1. Docker 核心原理：Namespaces、Cgroups、UnionFS
2. 镜像构建和 Dockerfile 编写技巧
3. 网络和存储原理
4. 容器与虚拟机的区别与优势
5. Docker Compose 使用场景
6. 镜像优化方法`,
        category: 'container',
        categoryName: '容器/DevOps',
        tags: ['镜像', '容器', 'Dockerfile', '网络', '数据卷', 'Compose'],
        author: '哈希',
        date: '2026-05-18',
        readTime: '45 分钟',
        views: 0,

    },
    {
        id: 16,
        title: '深度解析进程、线程与协程',
        visualPath: 'articles/concurrency.html',
        isVisual: true,
        excerpt: '本系列深入讲解进程、线程与协程的区别与联系，重点对比 Go Goroutine、Python asyncio、Java 线程等主流并发模型，帮助理解并发编程的核心概念。',
        content: `协程是用户态的轻量级线程，由程序自己调度，不需要系统介入。协程切换开销极小，可以轻松支持数十万个协程。
协程 vs 线程：线程由 OS 调度，协程由程序调度。协程在用户态切换，开销更小，并发能力更强。

四、Go Goroutine

Goroutine 由 Go 运行时管理，支持自动调度。使用 GPM 模型：G（Goroutine）、P（Processor）、M（Machine/线程）。通过 Channel 通信，避免共享内存。

五、Python asyncio

asyncio 是 Python 的异步编程框架，提供协程、事件循环、Task 等功能。async def 定义协程函数，await 挂起等待。适用于 I/O 密集型任务。

六、Java 线程

Java 提供 Thread、Runnable、Callable 来创建线程，使用 ExecutorService 线程池管理。JUC 提供丰富的并发工具类。

七、并发模型对比

主流模型：线程模型（Java/C++）、Goroutine 模型（Go）、Actor 模型（Erlang/Akka）、async/await 模型（Python/JS）。

八、常见问题与优化

竞态条件、死锁、活锁是常见并发问题。使用锁时按固定顺序、设置超时可以避免死锁。`,

        category: 'concurrency',
        categoryName: '并发编程',
        tags: ['Goroutine', 'asyncio', '线程池', '竞态条件', '死锁', '并发原语'],
        author: '哈希',
        date: '2026-05-18',
        readTime: '40 分钟',
        views: 0,

    },
    {
        id: 19,
        title: '深度解析 RabbitMQ',
        visualPath: 'articles/rabbitmq.html',
        isVisual: true,
        excerpt: '本文深入讲解 RabbitMQ 核心知识点：AMQP协议、交换机类型、消息确认、持久化、死信队列、集群高可用、Spring Boot集成等，配有可视化图表帮助理解。',
        content: `RabbitMQ 是最流行的消息中间件之一，在分布式系统中广泛应用于异步处理、解耦、削峰填谷等场景。本系列图文并茂地讲解 RabbitMQ 高频面试题。
一、基础概念

RabbitMQ 是一个实现了 AMQP（Advanced Message Queuing Protocol）协议的消息中间件。

1.1 为什么需要消息队列？

异步处理：提升系统响应速度
解耦：生产者和消费者不需要同时在线
削峰填谷：流量高峰时缓存消息
可靠传输：保证消息被可靠传递

1.2 核心概念

Producer：消息生产者
Consumer：消息消费者
Exchange：交换机，接收消息并路由
Queue：队列，存储消息
Binding：绑定，连接交换机和队列的规则
Routing Key：路由键，用于消息路由

二、交换机类型

2.1 Direct 交换机

完全匹配 Routing Key，只有完全一致才能路由成功。适合点对点消息传递。

2.2 Fanout 交换机

无视 Routing Key，将消息广播到所有绑定的队列。适合群发通知。

2.3 Topic 交换机

支持通配符匹配，* 匹配一个单词，# 匹配零个或多个单词。适合复杂路由场景。

2.4 Headers 交换机

根据消息头属性匹配，适合多条件路由。

三、队列

队列是 FIFO 的消息容器。重要属性：Name（队列名）、Durable（持久化）、Exclusive（独占）、Auto-delete（自动删除）。

四、消息确认机制

ACK 确认模式：
- 自动 ACK：消息投递后立即删除
- 手动 ACK：消费者处理完后自行确认

NACK 与 requeue：
- requeue=true：消息重新入队，等待重试
- requeue=false：进入死信队列

五、消息持久化

持久化三要素：
- 交换机 durable=true
- 队列 durable=true
- 消息 deliveryMode=2

不建议使用事务模式，性能损耗严重（60倍）。推荐使用 publisher confirms 模式。

六、死信队列（DLX）

死信产生场景：
- 消息被拒绝且不重新入队
- 消息超过 TTL 过期
- 队列达到最大长度

应用：订单超时未支付自动取消、处理失败消息的兜底处理。

七、TTL 过期机制

队列 TTL：所有消息统一过期时间
消息 TTL：单条消息单独设置过期时间

延迟队列实现：TTL + 死信队列组合使用。

八、RabbitMQ 集群

普通集群：队列只存在于一个节点，高可用性低
镜像集群：队列镜像到所有节点，高可用性高
仲裁队列：RabbitMQ 3.8+ 新特性，Quorum 复制

九、Spring Boot 集成

使用 spring-boot-starter-amqp 快速集成。支持 @RabbitListener 注解声明消费者，支持配置消息持久化、手动 ACK、队列和交换机自动声明。

十、面试重点

1. RabbitMQ 如何保证消息不丢失？
2. 如何实现延迟队列？
3. 多个消费者如何保证消息不重复消费？
4. RabbitMQ 和 Kafka 的区别？
5. 如何避免消息积压？`,
        category: 'middleware',
        categoryName: '微服务中间件',
        tags: ['交换机', '队列', '消息确认', '持久化', '死信队列', '集群'],
        author: '哈希',
        date: '2026-05-18',
        readTime: '40 分钟',
        views: 0,

    },
    {
        id: 20,
        title: '深度解析 Kubernetes',
        visualPath: 'articles/k8s.html',
        isVisual: true,
        excerpt: '本文深入讲解 Kubernetes 核心知识点：Pod、Deployment、Service、Ingress、ConfigMap、Volume、StatefulSet、调度机制、RBAC等，配有可视化图表帮助理解。',
        content: `Kubernetes（简称 K8s）是一个开源的容器编排平台，用于自动化容器化应用的部署、扩缩容和管理。本系列图文并茂地讲解 Kubernetes 高频面试题。
一、基础概念

Kubernetes 是 Google 内部的 Borg 系统的开源版本，现由 CNCF 维护。它提供了容器编排、服务发现、负载均衡、存储管理、安全控制等核心功能。

二、Pod 与控制器

Pod 是最小调度单元，可以包含一个或多个容器。Deployment 管理无状态应用，StatefulSet 管理有状态应用，DaemonSet 确保每个节点运行一个 Pod。

三、Service 与网络

Service 提供稳定的访问入口，类型包括 ClusterIP、NodePort、LoadBalancer。Ingress 提供基于域名和路径的 HTTP 路由。

四、配置与存储

ConfigMap 存储非敏感配置，Secret 存储敏感数据。Volume 支持临时存储、持久存储等多种类型，PersistentVolumeClaim 实现动态存储供给。

五、调度与安全

调度器根据资源、亲和性、污点容忍等条件选择最优节点。RBAC 通过 Role/ClusterRole 和 RoleBinding 控制权限。

六、面试重点

1. 理解 Pod、Deployment、Service 的关系
2. 掌握调度机制：亲和性、污点容忍
3. 理解 PV/PVC/StorageClass 的存储体系
4. 了解 RBAC 权限控制模型`,
        category: 'container',
        categoryName: '容器/DevOps',
        tags: ['Pod', 'Deployment', 'Service', 'Ingress', 'ConfigMap', 'RBAC'],
        author: '哈希',
        date: '2026-05-18',
        readTime: '45 分钟',
        views: 0,

    },
    {
        id: 23,
        title: '深度解析 Nacos',
        visualPath: 'articles/nacos.html',
        isVisual: true,
        excerpt: 'Nacos 是阿里巴巴开源的服务发现与配置管理平台，本系列深入讲解服务注册发现、配置中心、Namespace 分组、集群部署、Open API 等核心知识点。',
        content: `Nacos 是阿里巴巴开源的服务发现与配置管理平台，提供服务注册发现、配置管理、微服务管理等功能。本系列图文并茂地讲解 Nacos 高频面试题。
一、基础概念

Nacos（Naming and Configuration Service）是阿里巴巴开源的项目，致力于解决微服务架构中的服务注册发现和配置管理问题。Nacos 提供四大核心功能：服务注册发现、配置管理、元数据管理、流量管理。

二、服务注册与发现

Nacos 支持 AP（可用性）和 CP（一致性）两种模式。临时实例使用 HTTP 协议注册，通过心跳维持；持久实例使用 DNS 协议注册，需要手动下线。

三、配置中心

Nacos 配置中心支持配置的多版本管理、热更新、推送追踪。Namespace 用于环境隔离，Group 用于业务隔离，Data ID 用于区分不同配置文件。

四、Open API

Nacos 提供丰富的 Open API，支持服务注册、订阅、配置管理、实例查询等操作。SDK 支持 Java、Go、Python、NodeJS 等多种语言。

五、集群部署

Nacos 采用 Raft 协议实现集群一致性，支持投票数过半即可当选 Leader。推荐使用 3 节点及以上部署，确保高可用。

六、面试重点

1. 理解 Nacos 的 AP/CP 模式及切换
2. 掌握服务注册发现原理和心跳机制
3. 理解配置中心的 Namespace、Group、Data ID 三层隔离
4. 了解 Nacos 集群 Leader 选举机制`,
        category: 'middleware',
        categoryName: '微服务中间件',
        tags: ['Nacos', '服务发现', '配置中心', 'AP/CP模式', 'Raft协议'],
        author: '哈希',
        date: '2026-05-25',
        readTime: '45 分钟',
        views: 0,

    },
    {
        id: 24,
        title: '深度解析 JWT',
        visualPath: 'articles/jwt.html',
        isVisual: true,
        excerpt: 'JWT（JSON Web Token）是用于身份认证的开放标准，本系列深入讲解 JWT 构成原理、认证流程、Go 语言实现、Token 刷新策略、安全问题与防护等核心知识点。',
        content: `JWT 是 JSON Web Token 的缩写，是一种开放标准（RFC 7519），用于在各方之间安全地传输信息。JWT 是一种紧凑的、URL 安全的方式，用于表示在各方之间以 JSON 对象的形式声明的声明。

二、JWT 构成

JWT 由三部分组成：Header（头部）、Payload（载荷）、Signature（签名）。用点号分隔：Header.Payload.Signature

三、认证流程

用户登录后获取 Token，后续请求携带 Token，服务端验证后决定是否放行。

四、Go 语言实现

使用 golang-jwt/jwt 库生成和验证 Token。

五、Token 刷新策略

使用 Access Token + Refresh Token 双令牌策略。

六、安全问题

常见安全问题：签名密钥强度不足、不验证签名、不检查过期时间、敏感数据暴露、算法篡改攻击。

七、最佳实践

使用强密钥、始终验证签名、检查过期时间、不存放敏感信息。

面试小贴士：
1. 理解 JWT 三部分构成和签名原理
2. 掌握 Go 语言 JWT 签发和验证
3. 了解 Token 刷新策略和安全防护
4. 对比 JWT 与 Session 的优缺点`,
        category: 'network',
        categoryName: '网络/认证',
        tags: ['JWT', '认证', 'Token', '无状态', '安全'],
        author: '哈希',
        date: '2026-06-01',
        readTime: '40 分钟',
        views: 0,

    },
    {
        id: 25,
        title: '深度解析 etcd',
        visualPath: 'articles/etcd.html',
        isVisual: true,
        excerpt: 'etcd 是分布式一致性键值存储系统，本系列深入讲解 Raft 协议原理、Go 客户端 KV 操作、Watch 机制、Lease 租约、事务 Txn、服务发现、配置中心、分布式锁等核心知识点。',
        content: `etcd 是一个开源的分布式一致性键值存储系统，基于 Raft 共识算法，用于服务发现、配置管理、分布式锁等场景。etcd 是 Kubernetes 的核心组件，存储了集群的所有状态数据。

二、核心架构

etcd 采用两层架构：上层是 gRPC/HTTP 层，下层是 Raft 层和数据存储层。核心组件包括 Raft 共识模块、WAL 预写日志、Snapshot 快照、MVCC 多版本并发控制、Boltdb 存储引擎。

三、Raft 协议

Raft 通过 Leader 选举和日志复制实现数据一致性。Leader 处理所有写请求，复制到多数节点后提交。日志复制保证数据一致性。

四、Go 客户端 clientv3

使用 go.etcd.io/etcd/client/v3 连接 etcd，支持 Put、Range、Watch、Txn、Lease 等操作。

五、KV 操作与 Watch

Put/Range 实现键值的读写，Watch 实现配置变更推送和服务发现。

六、Lease 租约

租约用于服务注册和心跳续约，绑定租约的键值会在租约过期后自动删除。

七、事务 Txn

支持原子性的条件写入，通过 Compare 实现乐观锁，实现分布式锁等功能。

八、实战应用

服务发现：服务注册到 etcd，消费者通过 Watch 发现服务列表。
配置中心：配置存储在 etcd，变更时通过 Watch 实时推送。
分布式锁：利用 Txn + Lease 实现互斥锁。

面试小贴士：
1. 理解 Raft 协议原理：Leader 选举、日志复制
2. 掌握 Watch 机制和 Lease 租约
3. 了解 etcd 在 Kubernetes 中的应用
4. 对比 etcd 与 ZooKeeper/Redis`,
        category: 'middleware',
        categoryName: '微服务中间件',
        tags: ['etcd', 'Raft', '服务发现', '配置中心', '分布式锁', 'Go'],
        author: '哈希',
        date: '2026-06-01',
        readTime: '50 分钟',
        views: 0,

    },
    {
        id: 26,
        title: '秒杀系统架构与面试精讲',
        visualPath: 'articles/seckill.html',
        isVisual: true,
        excerpt: '深度讲解秒杀系统架构设计：PHP(Laravel+swoole)+Redis+RabbitMQ+MySQL+K8s，实现2W+ QPS 高并发下的库存扣减、防超卖、削峰填谷、弹性扩容。',
        content: '秒杀系统核心设计：前端限流 + 网关限流 + 应用层削峰 + 库存预减 + 异步下单。四层架构：前端层、接入服务层、缓存层、数据落地层，容器化部署在 K8s 集群。' +
            '\n\n一、核心防超卖：商品库存提前全量加载到 Redis，用 DECR 原子扣减，只有扣减成功的请求才投递下单消息到 RabbitMQ，失败直接返回已抢完。不在同步流程操作 MySQL。' +
            '\n\n二、削峰设计：RabbitMQ 做削峰填谷，把瞬时海量下单请求打散成平缓消费，PHP 消费者串行操作 MySQL 创建订单，把数据库瞬时压力从万级压降到百级。' +
            '\n\n三、弹性扩容：K8s HPA 根据 CPU/内存指标自动扩缩容，秒杀前手动提前扩容 Pod，峰值扛 2W+ QPS，活动结束自动缩容释放资源。' +
            '\n\n面试重点：四层架构设计、Redis 原子扣库存防超卖、MQ 异步削峰、K8s 弹性伸缩、多层限流降级熔断。',
        category: 'middleware',
        categoryName: '微服务中间件',
        tags: ['秒杀', '高并发', 'Redis', 'RabbitMQ', 'K8s', '架构设计'],
        author: '哈希',
        date: '2026-06-03',
        readTime: '40 分钟',
        views: 0,
    }
];

// 热门搜索标签
const hotSearchTags = [
    { name: 'MySQL', count: 25 },
    { name: 'Redis', count: 20 },
    { name: 'TCP/IP', count: 18 },
    { name: 'Docker', count: 16 },
    { name: 'Nacos', count: 12 },
    { name: 'JWT', count: 10 }
];