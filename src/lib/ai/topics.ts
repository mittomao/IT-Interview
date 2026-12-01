import type { InterviewRole, InterviewRound } from "@/types/interview";

const WARMUP_ANGLES: ReadonlyArray<string> = [
  "Hỏi về dự án gần đây nhất ứng viên tham gia và vai trò cụ thể của họ.",
  "Hỏi về một lỗi (bug) hoặc sự cố kỹ thuật đáng nhớ mà ứng viên từng tự tay xử lý.",
  "Hỏi về một quyết định kỹ thuật hoặc cải tiến hiệu năng mà ứng viên tâm đắc nhất.",
  "Hỏi lý do ứng viên chọn theo đuổi mảng chuyên môn hiện tại và công nghệ đang tập trung.",
  "Hỏi về trải nghiệm làm việc nhóm hoặc quy trình review code trong dự án gần nhất.",
];

const SOFT_SKILL_TOPICS: ReadonlyArray<string> = [
  "Bất đồng quan điểm kỹ thuật với đồng đội hoặc Tech Lead khi review code.",
  "Xử lý khi nhận ra task có nguy cơ trễ deadline vì phát sinh độ phức tạp.",
  "Tiếp nhận feedback khắt khe từ đồng nghiệp hoặc khách hàng.",
  "Cách giải thích một vấn đề kỹ thuật phức tạp cho người không chuyên (PM/BA).",
  "Cách tự học một công nghệ mới trong thời gian ngắn để đáp ứng dự án.",
  "Chủ động phát hiện và xử lý nợ kỹ thuật (technical debt) khi team đang chạy feature.",
];

const ROLE_TOPICS: Record<
  InterviewRole,
  { core: ReadonlyArray<string>; deep: ReadonlyArray<string>; problem: ReadonlyArray<string> }
> = {
  Frontend: {
    core: [
      "Event Loop, Microtask vs Macrotask trong JavaScript",
      "Closure, Scope và cơ chế this trong JavaScript",
      "Virtual DOM, Reconciliation và React rendering lifecycle",
      "State management (local state, Context, external store) và tránh re-render thừa",
      "CSS Layout (Flexbox/Grid), Specificity và Responsive design",
      "Browser storage (Cookie, localStorage, sessionStorage) và CORS",
      "TypeScript generics, union types và type narrowing",
    ],
    deep: [
      "Tối ưu Core Web Vitals (LCP, INP, CLS) và bundle splitting",
      "SSR, SSG, Streaming và Hydration mismatch trong Next.js",
      "Bảo mật Frontend: XSS, CSRF và xử lý token an toàn",
      "Caching dữ liệu phía client (stale-while-revalidate, optimistic UI)",
      "Accessibility (a11y) và quản lý focus/keyboard navigation",
      "Memory leak trong SPA (event listener, subscription, closure)",
    ],
    problem: [
      "Xử lý danh sách 10.000 dòng bị giật lag khi cuộn và lọc dữ liệu",
      "Thiết kế cơ chế debounce/cancel request khi user gõ tìm kiếm liên tục",
      "Debug hiện tượng UI bị nhấp nháy (flicker) hoặc race condition khi gọi nhiều API",
      "Thiết kế form nhiều bước có validate phức tạp và lưu nháp khi reload",
    ],
  },
  Backend: {
    core: [
      "RESTful API design, HTTP status codes và Idempotency",
      "SQL Index (B-Tree, Composite Index) và cách đọc EXPLAIN query",
      "ACID Transaction và các mức Isolation trong cơ sở dữ liệu",
      "Authentication & Authorization (JWT, Session, RBAC)",
      "Xử lý bất đồng bộ, connection pool và quản lý tài nguyên",
      "Caching cơ bản với Redis (TTL, Cache-Aside)",
      "Cấu trúc dữ liệu (HashMap, Queue, Heap) trong bài toán thực tế",
    ],
    deep: [
      "Xử lý Race Condition / Double Spending khi có nhiều request đồng thời",
      "Message Queue (Kafka/RabbitMQ) và xử lý retry / Dead Letter Queue",
      "Chiến lược Cache Invalidation và chống Cache Stampede",
      "Thiết kế Rate Limiter (Token Bucket / Sliding Window)",
      "Phân trang hiệu năng cao (Offset vs Cursor pagination) trên bảng lớn",
      "Observability: Structured logging, tracing và health check",
    ],
    problem: [
      "Truy vấn báo cáo bỗng chậm từ 50ms lên 5s khi dữ liệu tăng 10 lần",
      "Thiết kế API đặt hàng/thanh toán đảm bảo không trừ tiền trùng khi mạng chập chờn",
      "Debug API bị rò rỉ bộ nhớ hoặc nghẽn connection pool vào giờ cao điểm",
      "Thiết kế hệ thống gửi thông báo hàng loạt không làm nghẽn luồng chính",
    ],
  },
  Fullstack: {
    core: [
      "Luồng đi của một HTTP Request từ trình duyệt tới DB và quay lại",
      "Phân biệt CSR, SSR và Server Actions / Route Handlers",
      "Thiết kế schema quan hệ (1-N, N-N) và tối ưu truy vấn cơ bản",
      "Quản lý xác thực phiên (HTTP-only Cookie vs Bearer Token) và CORS",
      "Validate dữ liệu đồng bộ giữa Client và Server",
      "Xử lý lỗi tập trung và chuẩn hóa response API",
    ],
    deep: [
      "Tối ưu hiệu năng toàn chuỗi (Caching ở CDN, Next.js và Redis/DB)",
      "Upload & xử lý file lớn an toàn (presigned URL, streaming)",
      "Zero-downtime database migration khi thêm/sửa cột trên production",
      "Bảo mật toàn diện (XSS, CSRF, SQL Injection, Rate Limit)",
      "Tổ chức monorepo hoặc tách module giữa UI và business logic",
    ],
    problem: [
      "Người dùng báo bấm nút Lưu nhưng dữ liệu lúc có lúc mất hoặc bị trùng",
      "Thiết kế tính năng tìm kiếm + lọc đa điều kiện phản hồi dưới 200ms",
      "Debug lỗi hydration hoặc chênh lệch múi giờ giữa server và client",
      "Thiết kế luồng thanh toán/webhook đồng bộ trạng thái chính xác về UI",
    ],
  },
  Mobile: {
    core: [
      "Lifecycle của Screen / Activity / ViewController và quản lý bộ nhớ",
      "So sánh cơ chế render và thread model (UI Thread vs Background Thread)",
      "Lưu trữ dữ liệu offline (SQLite/Realm/AsyncStorage) và đồng bộ",
      "Navigation stack, Deep linking và xử lý back state",
      "Tối ưu danh sách cuộn (FlatList/RecyclerView) và tải ảnh",
    ],
    deep: [
      "Giảm thời gian khởi động app (cold start) và kích thước bundle/APK",
      "Xử lý mạng chập chờn, offline-first queue và retry thông minh",
      "Bảo mật mobile: Keychain/Keystore, SSL Pinning và chống lộ secret",
      "Push Notification lifecycle và xử lý khi app đang tắt/background",
      "Quản lý memory leak, battery drain và animation 60fps",
    ],
    problem: [
      "App bị crash OutOfMemory khi người dùng mở màn hình thư viện ảnh lớn",
      "Thiết kế cơ chế đồng bộ ghi chú offline khi thiết bị có mạng trở lại",
      "Debug hiện tượng rớt khung hình (jank) khi vừa cuộn vừa animate",
      "Xử lý refresh token đồng thời khi nhiều API cùng trả về 401",
    ],
  },
  "QA / Tester": {
    core: [
      "Phân biệt Smoke, Sanity, Regression và Integration Testing",
      "Kỹ thuật thiết kế test case (Equivalence Partitioning, Boundary Value)",
      "Kiểm thử API (status code, schema, edge cases, auth)",
      "Quy trình quản lý vòng đời bug và viết bug report chất lượng",
      "Kim tự tháp kiểm thử (Test Pyramid) và tỷ lệ Unit/Integration/E2E",
    ],
    deep: [
      "Chiến lược chống Flaky Tests trong bộ test E2E (Playwright/Cypress)",
      "Kiểm thử hiệu năng (Load test, Stress test) và phân tích bottleneck",
      "Tích hợp Automated Test vào CI/CD pipeline và tối ưu thời gian chạy",
      "Kiểm thử bảo mật cơ bản (IDOR, XSS, phân quyền theo role)",
      "Thiết kế dữ liệu test độc lập và dọn dẹp môi trường test",
    ],
    problem: [
      "Tính năng chạy ổn ở local nhưng liên tục lỗi ngẫu nhiên trên môi trường staging",
      "Chỉ còn 1 ngày trước release cho tính năng thanh toán lớn, bạn lập test plan thế nào?",
      "Debug một bug chỉ tái hiện được trên 10% thiết bị người dùng thật",
      "Thiết kế test suite cho API có rate limit và phụ thuộc dịch vụ bên thứ 3",
    ],
  },
  DevOps: {
    core: [
      "Linux process, file permissions, networking cơ bản (DNS, TCP, HTTP)",
      "Docker image layers, multi-stage build và tối ưu kích thước image",
      "CI/CD pipeline cơ bản (build, test, scan, deploy)",
      "Reverse proxy & Load balancer (Nginx, TLS termination, health check)",
      "Biến môi trường, quản lý secrets và cấu hình theo môi trường",
    ],
    deep: [
      "Chiến lược deploy không gián đoạn (Blue-Green, Canary, Rolling Update)",
      "Kubernetes cơ bản: Pod, Deployment, Service, Ingress và Liveness/Readiness probe",
      "Observability: Logs, Metrics (Prometheus/Grafana) và Alerting hiệu quả",
      "Infrastructure as Code (Terraform) và quản lý state an toàn",
      "Bảo mật container, least privilege IAM và phòng chống DDoS cơ bản",
    ],
    problem: [
      "Pod/Container liên tục bị OOMKilled hoặc CrashLoopBackOff sau bản deploy mới",
      "Xử lý sự cố CPU database tăng 100% ngay sau khi mở traffic giờ cao điểm",
      "Thiết kế quy trình rollback nhanh dưới 2 phút khi phát hiện lỗi production",
      "Debug lỗi kết nối chập chờn giữa service A và service B qua Load Balancer",
    ],
  },
};

function shuffleArray<T>(items: ReadonlyArray<T>): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Bốc ngẫu nhiên các chủ đề hạt giống phù hợp với Role và Vòng phỏng vấn,
 * ưu tiên loại trừ những chủ đề đã xuất hiện trong lịch sử gần đây.
 */
export function pickRandomTopics(params: {
  role: InterviewRole;
  round: InterviewRound;
  excludeTexts?: ReadonlyArray<string>;
  count?: number;
}): string[] {
  const { role, round, excludeTexts = [], count = 2 } = params;

  let pool: ReadonlyArray<string>;
  if (round === 1) {
    pool = WARMUP_ANGLES;
  } else if (round === 2) {
    pool = ROLE_TOPICS[role].core;
  } else if (round === 3) {
    pool = ROLE_TOPICS[role].deep;
  } else if (round === 4) {
    pool = ROLE_TOPICS[role].problem;
  } else {
    pool = SOFT_SKILL_TOPICS;
  }

  const normalizedHistory = excludeTexts.map((t) => t.toLowerCase()).join(" | ");

  const fresh = pool.filter((topic) => {
    const keywords = topic
      .toLowerCase()
      .split(/[\s,()/]+/)
      .filter((w) => w.length >= 4);
    if (keywords.length === 0) return true;
    const matchCount = keywords.filter((kw) =>
      normalizedHistory.includes(kw)
    ).length;
    return matchCount < Math.min(2, keywords.length);
  });

  const candidates = fresh.length >= count ? fresh : pool;
  return shuffleArray(candidates).slice(0, count);
}
