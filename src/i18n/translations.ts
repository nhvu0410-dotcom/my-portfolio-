export type Language = "en" | "vi" | "zh";

export type SampleId = "dog" | "cat" | "car";

export interface ExpertiseItem {
  index: string;
  id: "language" | "vision" | "analytics";
  title: string;
  description: string;
  tags: string[];
}

export interface ProjectStep {
  label: string;
  detail: string;
}

export interface ProjectConcept {
  index: string;
  id: "knowledge" | "invoice" | "forecast";
  title: string;
  category: string;
  summary: string;
  pipeline: [ProjectStep, ProjectStep, ProjectStep];
  briefPrompt: string;
}

export interface TranslationContent {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    ariaLabel: string;
    expertise: string;
    projects: string;
    contact: string;
    cta: string;
    languageAria: string;
  };
  hero: {
    eyebrow: string;
    name: string;
    role: string;
    intro: string;
    primaryCta: string;
    secondaryCta: string;
    university: string;
    program: string;
    availability: string;
  };
  classifier: {
    title: string;
    interactiveHint: string;
    forwardPass: string;
    confidence: string;
    layerInput: string;
    layerHidden: string;
    layerOutput: string;
    pause: string;
    play: string;
    resetView: string;
    webglFallback: string;
    samples: Record<SampleId, string>;
  };
  emailStory: {
    title: string;
    subtitle: string;
    play: string;
    pause: string;
    replay: string;
    webglFallback: string;
    lostCustomerBadge: string;
    lostCustomerSub: string;
    chapters: [string, string, string, string, string, string];
    captions: [string, string, string, string, string, string];
    workflowSteps: [string, string, string, string, string];
  };
  expertise: {
    index: string;
    label: string;
    heading: string;
    intro: string;
    items: ExpertiseItem[];
  };
  projects: {
    index: string;
    label: string;
    heading: string;
    intro: string;
    pipelineLabels: [string, string, string];
    discussCta: string;
    items: ProjectConcept[];
  };
  contact: {
    index: string;
    label: string;
    heading: string;
    intro: string;
    directLabel: string;
    copyEmail: string;
    copied: string;
    form: {
      name: string;
      namePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      company: string;
      companyPlaceholder: string;
      brief: string;
      briefPlaceholder: string;
      note: string;
      submit: string;
      submitting: string;
      success: string;
      errorGeneric: string;
      errorRateLimit: string;
      errorDuplicate: string;
      errorCooldown: string;
    };
  };
  footer: {
    credential: string;
    rights: string;
  };
}

export const translations: Record<Language, TranslationContent> = {
  en: {
    meta: {
      title: "Nguyen Hoang Vu | AI Engineer",
      description:
        "AI engineering for businesses and independent clients in Vietnam and worldwide.",
    },
    nav: {
      ariaLabel: "Main navigation",
      expertise: "Expertise",
      projects: "Projects",
      contact: "Contact",
      cta: "Discuss a project",
      languageAria: "Language",
    },
    hero: {
      eyebrow: "AI Engineer · Vietnam & Remote",
      name: "Nguyen Hoang Vu",
      role: "AI Engineer",
      intro:
        "I build AI tools for businesses and independent clients in Vietnam and worldwide. My focus is turning scattered knowledge, images, and operational data into tools people can use.",
      primaryCta: "Explore projects",
      secondaryCta: "Discuss a project",
      university: "Can Tho University",
      program: "Software Engineering",
      availability: "Open for freelance projects",
    },
    classifier: {
      title: "Image classification demo",
      interactiveHint: "Drag to orbit · Select input",
      forwardPass: "Forward pass",
      confidence: "Confidence",
      layerInput: "Input",
      layerHidden: "Hidden layers",
      layerOutput: "Output",
      pause: "Pause",
      play: "Play",
      resetView: "Reset view",
      webglFallback:
        "Interactive 3D view requires WebGL. Select a sample below to inspect illustrative softmax scores.",
      samples: {
        dog: "Dog",
        cat: "Cat",
        car: "Car",
      },
    },
    emailStory: {
      title: "AI Email Assistant",
      subtitle: "From Chaos to Intelligence",
      play: "Play",
      pause: "Pause",
      replay: "Replay",
      webglFallback:
        "3D storytelling preview requires WebGL. Use the chapters below to inspect the AI email workflow.",
      lostCustomerBadge: "CUSTOMER LOST",
      lostCustomerSub: "Important inquiry buried under unread volume",
      chapters: [
        "Overload",
        "Lost lead",
        "AI core",
        "Automation",
        "Clarity",
        "Reveal",
      ],
      captions: [
        "",
        "CUSTOMER LOST",
        "Meet your new AI assistant.",
        "Understand. Organize. Respond. Automatically.",
        "Less Chaos. More Productivity. Happier Customers.",
        "Your Inbox Deserves an Upgrade.",
      ],
      workflowSteps: [
        "Incoming",
        "Intent",
        "Classify",
        "Priority",
        "Auto-Reply",
      ],
    },
    expertise: {
      index: "01",
      label: "Expertise",
      heading: "How I can help",
      intro:
        "Focused engineering across language systems, visual understanding, and tabular forecasting — built around your actual workflow.",
      items: [
        {
          index: "01.1",
          id: "language",
          title: "Language AI & agents",
          description:
            "Give teams a conversational way to query databases, search internal documents, and run workflows across business tools.",
          tags: ["RAG", "SQL & Tool Use", "Multilingual"],
        },
        {
          index: "01.2",
          id: "vision",
          title: "Computer vision",
          description:
            "Extract fields from documents, detect and classify objects, or help shoppers find similar products from a photo.",
          tags: ["Document OCR", "Detection", "Visual Search"],
        },
        {
          index: "01.3",
          id: "analytics",
          title: "Predictive analytics",
          description:
            "Use historical data to forecast demand, classify records, and flag unusual patterns for review.",
          tags: ["Time Series", "Classification", "Anomaly Review"],
        },
      ],
    },
    projects: {
      index: "02",
      label: "Project concepts",
      heading: "AI in practice",
      intro:
        "These proposed projects illustrate the kinds of problems we could work on together.",
      pipelineLabels: ["Input", "AI system", "Outcome"],
      discussCta: "Discuss a similar project",
      items: [
        {
          index: "01",
          id: "knowledge",
          title: "An operations knowledge assistant",
          category: "Language AI",
          summary:
            "A team member asks about a policy or a sales figure in Vietnamese or English. The assistant retrieves the relevant passage or queries a reporting database, then returns an answer with its source.",
          pipeline: [
            {
              label: "Docs & database",
              detail: "Policies, SOPs, and reporting tables",
            },
            {
              label: "Retrieval + query",
              detail: "Grounded search and safe SQL generation",
            },
            {
              label: "Cited answer",
              detail: "Bilingual response linked to its source",
            },
          ],
          briefPrompt:
            "I would like to explore an operations knowledge assistant for our team. Our documents and data currently live in ",
        },
        {
          index: "02",
          id: "invoice",
          title: "Invoice extraction and review",
          category: "Computer vision",
          summary:
            "An accounting team uploads scanned invoices. The system extracts supplier IDs, dates, and totals, then highlights uncertain fields alongside the original image for review.",
          pipeline: [
            {
              label: "Scanned invoices",
              detail: "PDFs, scans, and mobile photos",
            },
            {
              label: "OCR + extraction",
              detail: "Structured fields with confidence checks",
            },
            {
              label: "Review queue",
              detail: "Flagged fields shown next to the original",
            },
          ],
          briefPrompt:
            "I would like to explore automated invoice or document extraction. The document volume and format we handle is ",
        },
        {
          index: "03",
          id: "forecast",
          title: "Store-level demand forecasting",
          category: "Predictive analytics",
          summary:
            "A retail planner uses sales history and seasonal patterns to estimate demand by store and product. Forecasts are compared with actual sales and a seasonal baseline before they inform purchasing.",
          pipeline: [
            {
              label: "Sales history",
              detail: "Store, SKU, and seasonal calendar data",
            },
            {
              label: "Forecast model",
              detail: "Baseline comparison and trend signals",
            },
            {
              label: "Purchasing plan",
              detail: "Clear estimates reviewed against actuals",
            },
          ],
          briefPrompt:
            "I would like to explore demand forecasting for our historical sales data. Our current planning workflow uses ",
        },
      ],
    },
    contact: {
      index: "03",
      label: "Contact",
      heading: "What would you like to build?",
      intro:
        "Tell me about your current workflow, the data you have, and the outcome you need.",
      directLabel: "Direct contact",
      copyEmail: "Copy email",
      copied: "Copied",
      form: {
        name: "Your name",
        namePlaceholder: "Nguyen Van A",
        email: "Email address",
        emailPlaceholder: "you@company.com",
        company: "Company or organization (optional)",
        companyPlaceholder: "Team or independent project",
        brief: "Project brief",
        briefPlaceholder:
          "What would you like to improve, and what would success look like?",
        note: "Sent directly and stored securely. Submissions are rate-limited to prevent spam.",
        submit: "Send inquiry",
        submitting: "Sending...",
        success: "Inquiry received. I will review it and reply to your email soon.",
        errorGeneric:
          "Could not send your inquiry right now. Please try again or email me directly.",
        errorRateLimit:
          "Too many submissions in a short time. Please wait a bit before trying again.",
        errorDuplicate:
          "This inquiry was already submitted recently. Please wait before sending it again.",
        errorCooldown:
          "Please wait a minute before sending another inquiry.",
      },
    },
    footer: {
      credential: "Can Tho University · Software Engineering",
      rights: "Freelance AI Engineering",
    },
  },
  vi: {
    meta: {
      title: "Nguyen Hoang Vu | Kỹ sư AI",
      description:
        "Giải pháp AI cho doanh nghiệp và cá nhân tại Việt Nam và quốc tế.",
    },
    nav: {
      ariaLabel: "Điều hướng chính",
      expertise: "Chuyên môn",
      projects: "Dự án",
      contact: "Liên hệ",
      cta: "Trao đổi về dự án",
      languageAria: "Ngôn ngữ",
    },
    hero: {
      eyebrow: "Kỹ sư AI · Việt Nam & Từ xa",
      name: "Nguyen Hoang Vu",
      role: "Kỹ sư AI",
      intro:
        "Tôi xây dựng công cụ AI cho doanh nghiệp và cá nhân tại Việt Nam và quốc tế, giúp họ tra cứu kiến thức nội bộ, xử lý hình ảnh và khai thác dữ liệu vận hành.",
      primaryCta: "Khám phá dự án",
      secondaryCta: "Trao đổi về dự án",
      university: "Đại học Cần Thơ",
      program: "Kỹ thuật phần mềm",
      availability: "Sẵn sàng nhận dự án freelance",
    },
    classifier: {
      title: "Minh họa phân loại ảnh",
      interactiveHint: "Kéo để xoay 3D · Chọn ảnh",
      forwardPass: "Lan truyền tiến",
      confidence: "Độ tin cậy",
      layerInput: "Đầu vào",
      layerHidden: "Lớp ẩn",
      layerOutput: "Đầu ra",
      pause: "Tạm dừng",
      play: "Phát",
      resetView: "Đặt lại góc nhìn",
      webglFallback:
        "Chế độ 3D tương tác cần WebGL. Hãy chọn một ảnh bên dưới để xem xác suất minh họa.",
      samples: {
        dog: "Chó",
        cat: "Mèo",
        car: "Ô tô",
      },
    },
    emailStory: {
      title: "Trợ lý email AI",
      subtitle: "Từ quá tải đến thông minh",
      play: "Phát",
      pause: "Tạm dừng",
      replay: "Phát lại",
      webglFallback:
        "Bản xem trước 3D cần WebGL. Chọn các chương bên dưới để xem quy trình xử lý email bằng AI.",
      lostCustomerBadge: "MẤT KHÁCH HÀNG",
      lostCustomerSub: "Yêu cầu quan trọng bị chìm giữa hàng loạt email chưa đọc",
      chapters: [
        "Quá tải",
        "Mất khách",
        "Lõi AI",
        "Tự động",
        "Rõ ràng",
        "Tổng kết",
      ],
      captions: [
        "",
        "MẤT KHÁCH HÀNG",
        "Gặp gỡ trợ lý AI mới của bạn.",
        "Hiểu. Sắp xếp. Phản hồi. Tự động.",
        "Ít hỗn loạn hơn. Năng suất cao hơn. Khách hàng hài lòng hơn.",
        "Hộp thư của bạn xứng đáng được nâng cấp.",
      ],
      workflowSteps: [
        "Đầu vào",
        "Ý định",
        "Phân loại",
        "Ưu tiên",
        "Gợi ý trả lời",
      ],
    },
    expertise: {
      index: "01",
      label: "Chuyên môn",
      heading: "Tôi có thể giúp gì cho bạn?",
      intro:
        "Tập trung giải quyết các bài toán thực tế về ngôn ngữ, thị giác máy tính và dự báo dữ liệu dựa trên quy trình sẵn có của đội ngũ.",
      items: [
        {
          index: "01.1",
          id: "language",
          title: "AI ngôn ngữ và trợ lý AI",
          description:
            "Giúp đội ngũ truy vấn dữ liệu, tìm tài liệu nội bộ và thực hiện quy trình trên các công cụ làm việc bằng hội thoại.",
          tags: ["RAG", "SQL & Công cụ", "Đa ngôn ngữ"],
        },
        {
          index: "01.2",
          id: "vision",
          title: "Thị giác máy tính",
          description:
            "Trích xuất thông tin từ chứng từ, nhận diện và phân loại đối tượng, hoặc tìm sản phẩm tương tự bằng ảnh.",
          tags: ["OCR chứng từ", "Nhận diện", "Tìm kiếm bằng ảnh"],
        },
        {
          index: "01.3",
          id: "analytics",
          title: "Phân tích dự báo",
          description:
            "Dùng dữ liệu lịch sử để dự báo nhu cầu, phân loại hồ sơ và phát hiện dấu hiệu bất thường cần kiểm tra.",
          tags: ["Chuỗi thời gian", "Phân loại", "Cảnh báo bất thường"],
        },
      ],
    },
    projects: {
      index: "02",
      label: "Ý tưởng dự án",
      heading: "Ứng dụng AI trong thực tế",
      intro:
        "Các ý tưởng dưới đây minh họa những bài toán chúng ta có thể cùng giải quyết.",
      pipelineLabels: ["Đầu vào", "Hệ thống AI", "Kết quả"],
      discussCta: "Trao đổi dự án tương tự",
      items: [
        {
          index: "01",
          id: "knowledge",
          title: "Trợ lý tra cứu cho đội vận hành",
          category: "AI ngôn ngữ",
          summary:
            "Nhân viên hỏi về chính sách hoặc doanh số bằng tiếng Việt hay tiếng Anh. Trợ lý tìm tài liệu hoặc truy vấn cơ sở dữ liệu báo cáo rồi trả lời kèm nguồn.",
          pipeline: [
            {
              label: "Tài liệu & CSDL",
              detail: "Quy định, SOP và bảng dữ liệu báo cáo",
            },
            {
              label: "Truy xuất + truy vấn",
              detail: "Tìm kiếm có kiểm chứng và tạo SQL an toàn",
            },
            {
              label: "Trả lời kèm nguồn",
              detail: "Phản hồi song ngữ gắn liên kết tài liệu gốc",
            },
          ],
          briefPrompt:
            "Tôi muốn trao đổi về trợ lý tra cứu kiến thức nội bộ cho đội ngũ. Hiện tại tài liệu và dữ liệu của chúng tôi lưu tại ",
        },
        {
          index: "02",
          id: "invoice",
          title: "Trích xuất và kiểm tra hóa đơn",
          category: "Thị giác máy tính",
          summary:
            "Kế toán tải lên hóa đơn đã quét. Hệ thống đọc mã nhà cung cấp, ngày và tổng tiền, rồi đánh dấu thông tin cần đối chiếu với ảnh gốc.",
          pipeline: [
            {
              label: "Hóa đơn quét",
              detail: "Tệp PDF, bản quét và ảnh chụp điện thoại",
            },
            {
              label: "OCR + trích xuất",
              detail: "Chuẩn hóa trường dữ liệu và chấm độ tin cậy",
            },
            {
              label: "Hàng đợi kiểm tra",
              detail: "Đánh dấu trường chưa chắc chắn cạnh ảnh gốc",
            },
          ],
          briefPrompt:
            "Tôi muốn trao đổi về hệ thống trích xuất hóa đơn hoặc chứng từ tự động. Khối lượng và định dạng tài liệu hiện tại là ",
        },
        {
          index: "03",
          id: "forecast",
          title: "Dự báo nhu cầu từng cửa hàng",
          category: "Phân tích dự báo",
          summary:
            "Người lập kế hoạch dùng lịch sử bán hàng và tính mùa vụ để ước tính nhu cầu theo cửa hàng và sản phẩm. Dự báo được đối chiếu với doanh số thực tế và mức cơ sở theo mùa trước khi dùng để lên kế hoạch nhập hàng.",
          pipeline: [
            {
              label: "Lịch sử bán hàng",
              detail: "Dữ liệu cửa hàng, SKU và lịch mùa vụ",
            },
            {
              label: "Mô hình dự báo",
              detail: "So sánh mức cơ sở và xu hướng theo mùa",
            },
            {
              label: "Kế hoạch nhập hàng",
              detail: "Ước tính rõ ràng đối chiếu doanh số thực tế",
            },
          ],
          briefPrompt:
            "Tôi muốn trao đổi về bài toán dự báo nhu cầu từ dữ liệu bán hàng lịch sử. Quy trình lập kế hoạch hiện nay của chúng tôi là ",
        },
      ],
    },
    contact: {
      index: "03",
      label: "Liên hệ",
      heading: "Bạn muốn xây dựng giải pháp gì?",
      intro:
        "Hãy chia sẻ quy trình hiện tại, dữ liệu bạn có và kết quả bạn mong muốn.",
      directLabel: "Liên hệ trực tiếp",
      copyEmail: "Sao chép email",
      copied: "Đã sao chép",
      form: {
        name: "Họ và tên",
        namePlaceholder: "Nguyễn Văn A",
        email: "Địa chỉ email",
        emailPlaceholder: "ban@congty.com",
        company: "Công ty hoặc tổ chức (không bắt buộc)",
        companyPlaceholder: "Doanh nghiệp hoặc dự án cá nhân",
        brief: "Mô tả dự án",
        briefPlaceholder:
          "Bạn muốn cải thiện điều gì và sẽ đánh giá kết quả như thế nào?",
        note: "Gửi trực tiếp và lưu an toàn. Biểu mẫu có giới hạn tần suất để chống spam.",
        submit: "Gửi yêu cầu",
        submitting: "Đang gửi...",
        success:
          "Đã nhận được yêu cầu của bạn. Tôi sẽ xem xét và phản hồi qua email sớm nhất.",
        errorGeneric:
          "Hiện chưa gửi được yêu cầu. Vui lòng thử lại sau hoặc gửi email trực tiếp cho tôi.",
        errorRateLimit:
          "Bạn đã gửi quá nhiều lần trong thời gian ngắn. Vui lòng đợi một chút rồi thử lại.",
        errorDuplicate:
          "Yêu cầu này vừa được gửi gần đây. Vui lòng chờ trước khi gửi lại.",
        errorCooldown:
          "Vui lòng chờ khoảng 1 phút trước khi gửi thêm yêu cầu mới.",
      },
    },
    footer: {
      credential: "Đại học Cần Thơ · Kỹ thuật phần mềm",
      rights: "Kỹ sư AI Freelance",
    },
  },
  zh: {
    meta: {
      title: "Nguyen Hoang Vu | AI 工程师",
      description: "为越南及全球企业和个人客户提供 AI 工程服务。",
    },
    nav: {
      ariaLabel: "主导航",
      expertise: "专业领域",
      projects: "项目",
      contact: "联系",
      cta: "洽谈项目",
      languageAria: "语言",
    },
    hero: {
      eyebrow: "AI 工程师 · 越南及远程",
      name: "Nguyen Hoang Vu",
      role: "AI 工程师",
      intro:
        "我为越南及海外的企业和个人客户开发 AI 工具，帮助他们检索内部知识、处理图像并分析运营数据。",
      primaryCta: "浏览项目",
      secondaryCta: "洽谈项目",
      university: "芹苴大学",
      program: "软件工程",
      availability: "可承接自由职业项目",
    },
    classifier: {
      title: "图像分类演示",
      interactiveHint: "拖动旋转 3D · 选择图像",
      forwardPass: "前向传播",
      confidence: "置信度",
      layerInput: "输入",
      layerHidden: "隐藏层",
      layerOutput: "输出",
      pause: "暂停",
      play: "播放",
      resetView: "重置视角",
      webglFallback:
        "交互式 3D 视图需要 WebGL。请在下方选择示例图片以查看示例概率。",
      samples: {
        dog: "狗",
        cat: "猫",
        car: "汽车",
      },
    },
    emailStory: {
      title: "AI 邮件助手",
      subtitle: "从混乱走向智能",
      play: "播放",
      pause: "暂停",
      replay: "重播",
      webglFallback:
        "3D 动画预览需要 WebGL 支持。可点击下方章节了解 AI 邮件处理流程。",
      lostCustomerBadge: "客户流失",
      lostCustomerSub: "重要询盘被淹没在大量未读邮件中",
      chapters: [
        "过载",
        "流失",
        "AI 核心",
        "自动化",
        "有序",
        "揭示",
      ],
      captions: [
        "",
        "客户流失",
        "认识你的全新 AI 助手。",
        "理解、整理、回复，全程自动。",
        "更少混乱，更高效率，更满意的客户。",
        "你的收件箱值得一次升级。",
      ],
      workflowSteps: [
        "收件",
        "意图识别",
        "智能分类",
        "优先级",
        "自动回复",
      ],
    },
    expertise: {
      index: "01",
      label: "专业领域",
      heading: "我能为您做什么？",
      intro:
        "围绕您的实际业务流程，提供语言系统、计算机视觉和预测分析的务实工程实现。",
      items: [
        {
          index: "01.1",
          id: "language",
          title: "语言 AI 与智能体",
          description:
            "团队可以通过对话查询数据库、检索内部文档，并在不同业务工具之间执行工作流程。",
          tags: ["RAG", "SQL 与工具调用", "多语言"],
        },
        {
          index: "01.2",
          id: "vision",
          title: "计算机视觉",
          description:
            "从文档中提取字段，检测和分类物体，或帮助顾客通过照片找到相似商品。",
          tags: ["文档 OCR", "目标检测", "以图搜图"],
        },
        {
          index: "01.3",
          id: "analytics",
          title: "预测分析",
          description:
            "利用历史数据预测需求、分类记录，并标记需要复核的异常情况。",
          tags: ["时间序列", "记录分类", "异常复核"],
        },
      ],
    },
    projects: {
      index: "02",
      label: "项目构想",
      heading: "AI 应用场景",
      intro: "以下项目构想展示了我们可以共同解决的业务问题。",
      pipelineLabels: ["输入", "AI 系统", "结果"],
      discussCta: "洽谈类似项目",
      items: [
        {
          index: "01",
          id: "knowledge",
          title: "运营知识助手",
          category: "语言 AI",
          summary:
            "员工可以用越南语或英语询问政策或销售数据。助手会检索相关段落或查询报表数据库，并在回答中附上来源。",
          pipeline: [
            {
              label: "文档与数据库",
              detail: "规章制度、SOP 与报表数据表",
            },
            {
              label: "检索与查询",
              detail: "有据检索与安全的 SQL 查询生成",
            },
            {
              label: "附来源回答",
              detail: "可溯源的双语精准回复",
            },
          ],
          briefPrompt:
            "我想了解适合我们团队的运营知识助手。目前我们的文档和数据存放在 ",
        },
        {
          index: "02",
          id: "invoice",
          title: "发票信息提取与复核",
          category: "计算机视觉",
          summary:
            "会计团队上传扫描发票后，系统提取供应商编号、日期和总额，并在原图旁标出需要核对的字段。",
          pipeline: [
            {
              label: "扫描发票",
              detail: "PDF、扫描件与手机拍照",
            },
            {
              label: "OCR 与提取",
              detail: "结构化字段提取与置信度评估",
            },
            {
              label: "复核队列",
              detail: "在原图旁高亮需核对的不确定字段",
            },
          ],
          briefPrompt:
            "我想了解自动化发票或文档提取方案。我们目前的文档数量和格式是 ",
        },
        {
          index: "03",
          id: "forecast",
          title: "门店需求预测",
          category: "预测分析",
          summary:
            "零售团队根据销售历史和季节规律预测各门店、各商品的需求，并将预测与实际销量和季节性基准比较，以辅助采购。",
          pipeline: [
            {
              label: "销售历史",
              detail: "门店、SKU 与季节性日历数据",
            },
            {
              label: "预测模型",
              detail: "结合季节基准对比与趋势信号",
            },
            {
              label: "采购计划",
              detail: "可对照实际销量的清晰预测结果",
            },
          ],
          briefPrompt:
            "我想了解基于历史销售数据的需求预测方案。我们目前的计划流程是 ",
        },
      ],
    },
    contact: {
      index: "03",
      label: "联系",
      heading: "您想开发什么项目？",
      intro: "欢迎介绍您目前的工作流程、已有数据和希望实现的目标。",
      directLabel: "直接联系",
      copyEmail: "复制邮箱",
      copied: "已复制",
      form: {
        name: "姓名",
        namePlaceholder: "张伟",
        email: "电子邮箱",
        emailPlaceholder: "you@company.com",
        company: "公司或机构（选填）",
        companyPlaceholder: "团队或个人项目",
        brief: "项目简介",
        briefPlaceholder: "您希望改进哪些方面？怎样衡量项目成效？",
        note: "直接安全提交保存，表单已启用防刷频率限制。",
        submit: "发送项目咨询",
        submitting: "正在发送...",
        success: "已收到您的咨询，我将尽快查看并通过邮件回复您。",
        errorGeneric: "暂时无法提交您的咨询，请稍后重试或直接发送邮件联系我。",
        errorRateLimit: "短时间内提交次数过多，请稍后再试。",
        errorDuplicate: "该咨询刚刚已提交过，请勿重复发送。",
        errorCooldown: "请等待约 1 分钟后再提交新的咨询。",
      },
    },
    footer: {
      credential: "芹苴大学 · 软件工程",
      rights: "自由职业 AI 工程服务",
    },
  },
};
