# AI Agent 服务接口说明

## 通用说明

### 基础地址
```
http://localhost:8091/api/v1/
```

### 统一响应包装

所有接口（除流式接口外）统一使用 `Response<T>` 格式返回：

```json
{
  "code": "0000",
  "info": "成功",
  "data": { ... }
}
```

| 字段 | 类型 | 必含 | 描述 |
|------|------|------|------|
| `code` | String | 是 | 状态码，`0000` 表示成功，其余表示失败 |
| `info` | String | 是 | 状态描述信息 |
| `data` | T | 否 | 业务数据，失败时可能为 `null` |

### 状态码说明

| code | info | 说明 |
|------|------|------|
| `0000` | 成功 | 请求成功 |
| `0001` | 未知失败 | 系统未知异常 |
| `0002` | 非法参数 | 参数校验失败 |
| `0003` | 不存在的方法 | 方法未找到 |
| `E0001` | 智能体ID不存在 | 指定的 agentId 没有对应的配置 |

### 跨域

接口已开启全局跨域支持：`@CrossOrigin(origins = "*")`

---

## 接口一：查询智能体配置列表

获取所有可用的智能体列表。

### 请求

- **接口名称**：`queryAiAgentConfigList`
- **HTTP 方法**：`GET`
- **URL**：`/api/v1/query_ai_agent_config_list`
- **请求参数**：无

### 响应

响应内容为 `Response<List<AiAgentConfigResponseDTO>>`

#### 响应 data 字段说明（数组元素）

| 字段 | 类型 | 必含 | 描述 |
|------|------|------|------|
| `agentId` | String | 是 | 智能体唯一 ID |
| `agentName` | String | 是 | 智能体名称 |
| `agentDesc` | String | 是 | 智能体描述 |

#### 响应示例

```json
{
  "code": "0000",
  "info": "成功",
  "data": [
    {
      "agentId": "100001",
      "agentName": "测试智能体01",
      "agentDesc": "一个测试的智能体"
    },
    {
      "agentId": "100002",
      "agentName": "测试智能体02",
      "agentDesc": "并行研究并汇总的智能体管道"
    },
    {
      "agentId": "100003",
      "agentName": "单一智能体",
      "agentDesc": "单一智能体"
    }
  ]
}
```

---

## 接口二：创建会话

为指定用户和智能体创建一个新的对话会话。

### 请求

- **接口名称**：`createSession`
- **HTTP 方法**：`GET`
- **URL**：`/api/v1/create_session`

#### 请求参数（Query Parameters）

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| `agentId` | String | 是 | 智能体 ID，指定与哪个智能体对话 |
| `userId` | String | 是 | 用户标识（如 `user001`） |

#### 请求示例
```
GET /api/v1/create_session?agentId=100001&userId=user001
```

### 响应

响应内容为 `Response<CreateSessionResponseDTO>`

#### 响应 data 字段说明

| 字段 | 类型 | 必含 | 描述 |
|------|------|------|------|
| `sessionId` | String | 是 | 创建的会话 ID，后续对话需使用该 ID |

#### 响应示例

```json
{
  "code": "0000",
  "info": "成功",
  "data": {
    "sessionId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
  }
}
```

---

## 接口三：对话（非流式）

发送消息给智能体，一次性返回完整回复内容。

### 请求

- **接口名称**：`chat`
- **HTTP 方法**：`POST`
- **URL**：`/api/v1/chat`
- **Content-Type**：`application/x-www-form-urlencoded`

#### 请求参数（Form Body）

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| `agentId` | String | 是 | 智能体 ID |
| `userId` | String | 是 | 用户标识 |
| `sessionId` | String | 否 | 会话 ID；为空时自动创建新会话 |
| `message` | String | 是 | 用户发送的消息内容 |

#### 请求示例（curl）
```bash
curl -X POST http://localhost:8091/api/v1/chat \
  -d "agentId=100001&userId=user001&sessionId=xxx&message=你好"
```

### 响应

响应内容为 `Response<ChatResponseDTO>`

#### 响应 data 字段说明

| 字段 | 类型 | 必含 | 描述 |
|------|------|------|------|
| `content` | String | 是 | 智能体回复内容（多段文本以换行符连接） |

#### 响应示例

```json
{
  "code": "0000",
  "info": "成功",
  "data": {
    "content": "你好！我是AI助手，有什么可以帮助你的吗？"
  }
}
```

---

## 接口四：流式对话（SSE）

以 Server-Sent Events（SSE）流式方式发送消息给智能体，实时接收逐段回复。

### 请求

- **接口名称**：`chatStream`
- **HTTP 方法**：`POST`
- **URL**：`/api/v1/chat_stream`
- **Content-Type**：`application/x-www-form-urlencoded`
- **响应 Content-Type**：`text/event-stream`

#### 请求参数（Form Body）

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| `agentId` | String | 是 | 智能体 ID |
| `userId` | String | 是 | 用户标识 |
| `sessionId` | String | 是 | 会话 ID，需先通过 `createSession` 接口创建 |
| `message` | String | 是 | 用户发送的消息内容 |

#### 请求示例（curl）
```bash
curl -X POST http://localhost:8091/api/v1/chat_stream \
  -d "agentId=100001&userId=user001&sessionId=xxx&message=给我写一段冒泡排序代码"
```

### 响应

使用 SSE 协议以 `text/event-stream` 格式流式输出。每条消息格式为：

```
data:<内容>\n\n
```

#### 响应示例（流式数据流）
```
data:好的

data:，我来为你写一段冒泡排序代码

data:：

data:

data:```java
data:public class BubbleSort {
data:    public static void main(String[] args) {
...
```

#### 前端接入说明

使用 `EventSource API` 或 `fetch + ReadableStream` 接收：

- **方式一（推荐）**：使用 `EventSource`，自动解析 SSE 协议
  - URL 使用 POST 方式时 `EventSource` 不支持，建议使用 `fetch`
- **方式二**：使用 `fetch` 的 `response.body.getReader()` 读取流，按 `\n\n` 分割事件，取 `data:` 前缀后的内容

**注意**：
- 连接超时时间为 3 分钟
- 流结束后连接自动关闭
- 收到完整回复后需要关闭流
