import type { CaseScenario } from "@/types/case";

export const CASE_02_RLS_OPEN_DOOR: CaseScenario = {
  slug: "rls-open-database",
  code: "INC-02",
  number: 2,
  title: "Veritabanı Kapısı Açık Kaldı",
  tagline: "Supabase RLS kapalı unutuldu; giriş yapan her kullanıcı tüm müşterilerin özel notlarını çekebiliyor.",
  category: "Veritabanı & RLS",
  treeDomainId: "database-rls",
  difficulty: "Orta",
  xpReward: 200,
  estimatedMinutes: 5,
  availability: "active",
  workbenchType: "sql-studio",
  defaultDevToolsTab: "database",
  briefing: {
    context:
      "AI ile bir 'Kişisel Finans & Notlar' uygulaması yaptın. Frontend'de sadece giriş yapan kullanıcının kendi kartları görünsün diye .eq('user_id', user.id) filtresi koydun.",
    symptom:
      "Bir kullanıcı F12'den Supabase REST endpoint'ine aynı anon key ile filtresiz GET isteği attı ve 1.400 müşterinin tüm özel kayıtları JSON olarak önüne döküldü.",
    mission:
      "İsteği tetikle, F12 > DB / SQL sekmesinde RLS açığını ve sızan satırları yakala, veritabanı seviyesinde kuralı kilitle ve AI'a doğru SQL/mimari görevini ver.",
  },
  miniApp: {
    appName: "VaultNotes SaaS",
    urlBar: "https://vaultnotes.app/dashboard",
    promptLabel: "Aktif Oturum (Saldırgan / Sıradan Kullanıcı)",
    sampleInput:
      "Giriş yapan hesap: ali@test.com (auth.uid = usr_ali_42). Saldırgan UI filtresini atlayıp doğrudan /rest/v1/private_notes?select=* isteği gönderiyor.",
    actionButtonLabel: "Filtresiz DB İsteğini Gönder",
    brokenOutput: {
      statusBadge: "200 OK — 3 farklı kullanıcının verisi sızdı!",
      text: "• usr_ali_42: Kira ödemesi hatırlatması\n• usr_zeynep_09: Şirket banka PIN: 4829 [BAŞKASININ VERİSİ]\n• usr_mert_17: Yatırımcı sözleşme taslağı [BAŞKASININ VERİSİ]",
      subtext:
        "Frontend'de filtre koymuş olman hiçbir şeyi korumadı! Veritabanında RLS kapalı olduğu için tüm tablo dışarı aktı.",
    },
    fixedOutput: {
      statusBadge: "200 OK — RLS devrede (Sadece kendi satırı)",
      text: "• usr_ali_42: Kira ödemesi hatırlatması",
      subtext:
        "PostgreSQL Row Level Security (auth.uid() = user_id) sorguyu veritabanı çekirdeğinde filtreledi. Başka hiçbir satır dönmedi.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (usr_ali_42)",
        sublabel: "anon key + JWT Token",
        layer: "client",
        x: 16,
        y: 50,
        health: "warning",
        badge: "UI FİLTRESİ ATLANDI",
        inspector: {
          summary:
            "Kullanıcı kendi tarayıcısından Supabase URL'ine doğrudan istek atabilir. Frontend kodundaki .eq('user_id', ...) filtresini silmek 2 saniye sürer.",
          environment: "Browser / cURL (Güvenilmez Ortam)",
          notes: "Frontend sadece kullanıcı arayüzüdür; asla güvenlik duvarı değildir.",
        },
      },
      {
        id: "postgrest",
        label: "Supabase REST API",
        sublabel: "GET /rest/v1/private_notes",
        layer: "edge",
        x: 50,
        y: 50,
        health: "danger",
        badge: "RLS CHECK: DEVRE DIŞI",
        inspector: {
          summary:
            "PostgREST gelen JWT'yi okudu (usr_ali_42), ancak private_notes tablosunda Row Level Security kapalı olduğu için satır bazlı yetki kontrolü yapmadı.",
          environment: "API Gateway",
          headers: {
            apikey: "eyJhbGciOi...anon_public_key",
            Authorization: "Bearer eyJhbGci...usr_ali_42",
          },
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB",
        sublabel: "public.private_notes",
        layer: "database",
        x: 84,
        y: 50,
        health: "danger",
        badge: "RLS: OFF (TÜM TABLO AÇIK)",
        inspector: {
          summary:
            "Veritabanı sorguyu hiçbir WHERE user_id kısıtı olmadan çalıştırdı ve tablodaki tüm kullanıcıların özel kayıtlarını geri döndürdü.",
          environment: "PostgreSQL 16",
          exposedData: [
            "RLS = FALSE",
            "usr_zeynep_09 kaydı sızdı",
            "usr_mert_17 kaydı sızdı",
          ],
          notes: "Supabase'de bir tabloda RLS kapalıysa, public anon key'e sahip herkes tüm tabloyu okuyabilir.",
        },
      },
    ],
    edges: [
      {
        id: "e-b-p",
        from: "browser",
        to: "postgrest",
        label: "GET /private_notes?select=*",
        status: "danger",
        sequence: 1,
      },
      {
        id: "e-p-db",
        from: "postgrest",
        to: "postgres",
        label: "SELECT * (RLS YOK!)",
        status: "danger",
        sequence: 2,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (usr_ali_42)",
        sublabel: "anon key + JWT Token",
        layer: "client",
        x: 16,
        y: 50,
        health: "secure",
        badge: "FİLTRESİZ İSTEK DENENDİ",
        inspector: {
          summary:
            "Saldırgan yine filtresiz ?select=* isteği attı. Ancak güvenlik artık tarayıcıya değil, veritabanına emanet.",
          environment: "Browser / cURL",
        },
      },
      {
        id: "postgrest",
        label: "Supabase REST API",
        sublabel: "JWT → auth.uid() = usr_ali_42",
        layer: "edge",
        x: 50,
        y: 50,
        health: "secure",
        badge: "JWT DOĞRULANDI",
        inspector: {
          summary:
            "API katmanı imzalı JWT içindeki kullanıcı kimliğini (usr_ali_42) PostgreSQL oturumuna aktardı.",
          environment: "API Gateway",
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB (RLS ON)",
        sublabel: "POLICY: auth.uid() = user_id",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "SATIR BAZLI KİLİT",
        inspector: {
          summary:
            "PostgreSQL her satırı auth.uid() = user_id kuralından geçirdi. Diğer kullanıcıların satırları motor seviyesinde reddedildi.",
          environment: "PostgreSQL 16 (RLS Aktif)",
          notes: "Frontend'de filtre unutulsa veya saldırgan cURL atsa bile veri sızmaz.",
        },
      },
    ],
    edges: [
      {
        id: "e-b-p-ok",
        from: "browser",
        to: "postgrest",
        label: "GET /private_notes?select=*",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-p-db-ok",
        from: "postgrest",
        to: "postgres",
        label: "RLS Filter: user_id = usr_ali_42",
        status: "secure",
        sequence: 2,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "rls-req-1",
        method: "GET",
        url: "https://xyzproj.supabase.co/rest/v1/private_notes?select=*",
        domain: "xyzproj.supabase.co",
        path: "/rest/v1/private_notes?select=*",
        status: 200,
        statusText: "OK",
        durationMs: 68,
        size: "2.4 kB",
        initiator: "curl / DevTools Console",
        riskTag: "YETKİSİZ",
        requestHeaders: [
          { key: "apikey", value: "eyJhbGciOiJIUzI1NiIs...anon_public" },
          { key: "Authorization", value: "Bearer eyJ...sub:usr_ali_42" },
        ],
        responseHeaders: [
          { key: "Content-Type", value: "application/json" },
          { key: "Content-Range", value: "0-2/3" },
        ],
        responseBody: JSON.stringify(
          [
            { id: 101, user_id: "usr_ali_42", title: "Kira ödemesi hatırlatması" },
            { id: 102, user_id: "usr_zeynep_09", title: "Şirket banka PIN: 4829" },
            { id: 103, user_id: "usr_mert_17", title: "Yatırımcı sözleşme taslağı" },
          ],
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "rls-log-1",
        level: "warn",
        timestamp: "19:21:04.210",
        source: "DBAuditor",
        message:
          "Kritik: usr_ali_42 oturumuyla çalışan sorgu başka kullanıcılara ait 2 satır döndürdü! DB / SQL sekmesini incele.",
      },
    ],
    sources: [
      {
        id: "src-rls-sql",
        path: "supabase/migrations/001_create_notes.sql",
        language: "sql",
        runtimeBadge: "Veritabanı (PostgreSQL)",
        lines: [
          { lineNumber: 1, code: "CREATE TABLE public.private_notes (", highlight: "neutral" },
          { lineNumber: 2, code: "  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,", highlight: "neutral" },
          { lineNumber: 3, code: "  user_id uuid NOT NULL REFERENCES auth.users(id),", highlight: "neutral" },
          { lineNumber: 4, code: "  title text NOT NULL,", highlight: "neutral" },
          { lineNumber: 5, code: "  secret_body text NOT NULL", highlight: "neutral" },
          { lineNumber: 6, code: ");", highlight: "neutral" },
          { lineNumber: 7, code: "", highlight: "neutral" },
          {
            lineNumber: 8,
            code: "-- AI bu tabloyu oluşturdu ama ENABLE ROW LEVEL SECURITY unutuldu!",
            highlight: "danger",
            isEvidence: true,
            annotation: "KRİTİK EKSİK: Tabloda RLS kapalı",
          },
        ],
      },
    ],
    database: {
      tableName: "public.private_notes",
      rlsEnabled: false,
      activePolicy: null,
      policyStatus: "missing",
      executedSql: "SELECT id, user_id, title FROM public.private_notes;",
      durationMs: 4,
      rowsReturned: 3,
      actorContext: "auth.uid() = 'usr_ali_42'",
      columns: ["id", "user_id", "title"],
      policyWarning:
        "ROW LEVEL SECURITY KAPALI! PostgreSQL satır sahipliğini kontrol etmeden tüm kayıtları döndürdü.",
      isPolicyEvidence: true,
      rows: [
        {
          id: "row-101",
          values: ["101", "usr_ali_42", "Kira ödemesi hatırlatması"],
          highlight: "neutral",
        },
        {
          id: "row-102",
          values: ["102", "usr_zeynep_09", "Şirket banka PIN: 4829"],
          highlight: "danger",
          isEvidence: true,
          evidenceLabel: "Başkasının satırı sızdı!",
        },
        {
          id: "row-103",
          values: ["103", "usr_mert_17", "Yatırımcı sözleşme taslağı"],
          highlight: "danger",
          isEvidence: true,
          evidenceLabel: "Başkasının satırı sızdı!",
        },
      ],
    },
  },
  fixedDevTools: {
    network: [
      {
        id: "rls-req-fixed",
        method: "GET",
        url: "https://xyzproj.supabase.co/rest/v1/private_notes?select=*",
        domain: "xyzproj.supabase.co",
        path: "/rest/v1/private_notes?select=*",
        status: 200,
        statusText: "OK",
        durationMs: 54,
        size: "0.4 kB",
        initiator: "curl / DevTools Console",
        riskTag: "GÜVENLİ",
        requestHeaders: [
          { key: "apikey", value: "eyJhbGciOiJIUzI1NiIs...anon_public" },
          { key: "Authorization", value: "Bearer eyJ...sub:usr_ali_42" },
        ],
        responseHeaders: [
          { key: "Content-Type", value: "application/json" },
          { key: "Content-Range", value: "0-0/1" },
        ],
        responseBody: JSON.stringify(
          [{ id: 101, user_id: "usr_ali_42", title: "Kira ödemesi hatırlatması" }],
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "rls-log-fixed",
        level: "info",
        timestamp: "19:23:18.040",
        source: "DBAuditor",
        message: "Doğrulandı: RLS politikası aktif. Filtresiz istek atılsa bile yalnızca usr_ali_42 satırı döndü.",
      },
    ],
    sources: [
      {
        id: "src-rls-fixed",
        path: "supabase/migrations/002_enable_rls_notes.sql",
        language: "sql",
        runtimeBadge: "Veritabanı (PostgreSQL)",
        lines: [
          {
            lineNumber: 1,
            code: "ALTER TABLE public.private_notes ENABLE ROW LEVEL SECURITY;",
            highlight: "secure",
            annotation: "Tablo kilidi açıldı",
          },
          { lineNumber: 2, code: "", highlight: "neutral" },
          {
            lineNumber: 3,
            code: 'CREATE POLICY "Users can only access own notes"',
            highlight: "secure",
          },
          { lineNumber: 4, code: "  ON public.private_notes", highlight: "neutral" },
          { lineNumber: 5, code: "  FOR ALL", highlight: "neutral" },
          {
            lineNumber: 6,
            code: "  USING (auth.uid() = user_id)",
            highlight: "secure",
            annotation: "Okuma/silme kontrolü",
          },
          {
            lineNumber: 7,
            code: "  WITH CHECK (auth.uid() = user_id);",
            highlight: "secure",
            annotation: "Yazma/güncelleme kontrolü",
          },
        ],
      },
    ],
    database: {
      tableName: "public.private_notes",
      rlsEnabled: true,
      activePolicy: "USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)",
      policyStatus: "secure",
      executedSql:
        "SELECT id, user_id, title FROM public.private_notes WHERE (auth.uid() = user_id);",
      durationMs: 3,
      rowsReturned: 1,
      actorContext: "auth.uid() = 'usr_ali_42'",
      columns: ["id", "user_id", "title"],
      rows: [
        {
          id: "row-101-ok",
          values: ["101", "usr_ali_42", "Kira ödemesi hatırlatması"],
          highlight: "secure",
        },
      ],
    },
  },
  evidencePrompt: {
    instruction:
      "F12 DevTools'ta DB / SQL sekmesini incele ve RLS kapalı uyarısına veya başka bir kullanıcıya ait (usr_zeynep_09 / usr_mert_17) sızan satıra tıkla.",
    successTitle: "Kanıt Yakalandı: RLS Eksikliği Nedeniyle Yatay Veri Sızıntısı",
    successDetail:
      "Tabloda Row Level Security kapalı olduğu için usr_ali_42 oturumu başka kullanıcıların satırlarını doğrudan çekebildi.",
    foundLabel: "RLS: OFF → usr_zeynep_09 & usr_mert_17 satırları sızdı",
  },
  fixOptions: [
    {
      id: "fix-frontend-filter",
      title: "Frontend'deki React sorgusuna .eq('user_id', user.id) ekle",
      subtitle: "Sadece giriş yapan kullanıcının notlarını ekranda göster.",
      badge: "Sadece UI Filtresi",
      isCorrect: false,
      codePreview: `const { data } = await supabase\n  .from("private_notes")\n  .select("*")\n  .eq("user_id", user.id);`,
      wrongFeedback:
        "Yetersiz! Bu sadece arayüzde gizler. Saldırgan F12 Console veya cURL ile .eq() olmadan istek attığında tüm tablo yine sızar.",
    },
    {
      id: "fix-rls-policy",
      title: "PostgreSQL'de RLS'i aç ve auth.uid() = user_id politikası yaz",
      subtitle:
        "Yetkilendirmeyi tarayıcıdan çıkarıp doğrudan veritabanı motorunun içine kilitle.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `ALTER TABLE private_notes ENABLE ROW LEVEL SECURITY;\nCREATE POLICY "own_rows" ON private_notes\n  FOR ALL USING (auth.uid() = user_id)\n  WITH CHECK (auth.uid() = user_id);`,
      correctFeedback:
        "Tam isabet! Artık saldırgan filtresiz istek atsa bile PostgreSQL sadece auth.uid() ile eşleşen satırları döndürür. Şimdi güvenli akışı test et.",
    },
    {
      id: "fix-rename-table",
      title: "Tablo adını tahmin edilemez bir isimle değiştir",
      subtitle: "private_notes yerine notes_x92k_secret yap ki kimse bulamasın.",
      badge: "Güvenlik İllüzyonu",
      isCorrect: false,
      codePreview: `ALTER TABLE private_notes RENAME TO notes_x92k_secret;`,
      wrongFeedback:
        "Gizlilik güvenlik değildir! Tablo adı zaten tarayıcıya inen JS kodunda ve Network sekmesinde açıkça görünür.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "Supabase veya PostgreSQL tablosu oluştururken AI'ın bu açığı bir daha bırakmaması için hangi görevi verirsin?",
    options: [
      {
        id: "rls-ai-weak",
        label: "Frontend Odaklı Prompt",
        toneBadge: "Eksik",
        promptText:
          '"Kullanıcılar sadece kendi notlarını görsün, dashboard bileşeninde user_id filtresi ekle."',
        isCorrect: false,
        feedback:
          "Bu prompt AI'a sadece React tarafına filtre koydurur; veritabanı kapısı açık kalmaya devam eder.",
      },
      {
        id: "rls-ai-strong",
        label: "Veritabanı Güvenlik Spesifikasyonu",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"private_notes tablosu için migration yaz: ENABLE ROW LEVEL SECURITY aktif olsun; SELECT, INSERT, UPDATE, DELETE için auth.uid() = user_id USING ve WITH CHECK politikalarını ekle. Asla USING (true) kullanma."',
        isCorrect: true,
        feedback:
          "Kusursuz! Hem RLS'i zorunlu kıldın hem de AI'ın sık yaptığı 'USING (true)' kestirme hatasını baştan yasakladın.",
      },
      {
        id: "rls-ai-service-role",
        label: "Tehlikeli Kestirme",
        toneBadge: "Kritik Risk",
        promptText:
          '"RLS hatalarıyla uğraşmayalım, frontendde SUPABASE_SERVICE_ROLE_KEY kullanarak bağlan."',
        isCorrect: false,
        feedback:
          "Felaket! Service Role Key tüm RLS kurallarını baypas eder; bunu frontend'e koymak tüm veritabanının admin şifresini dağıtmak demektir.",
      },
    ],
  },
  postMortem: {
    headline: "Mimari Kural #2: Frontend Filtresi Güvenlik Değildir, Yetki Veritabanında Yaşamalıdır",
    whatWentWrong:
      "AI hızlı prototip çıkarırken tabloyu oluşturdu ama RLS'i açmayı unuttu (veya USING (true) bıraktı). React tarafındaki .eq() filtresi normal kullanıcıyı kısıtlasa da saldırgan doğrudan API'ye filtresiz istek atarak tüm tabloyu okudu.",
    architecturalRule:
      "Kullanıcı verisi tutan her tabloda RLS (Row Level Security) varsayılan olarak açık olmalı ve hem okuma (USING) hem yazma (WITH CHECK) kuralları auth.uid() ile bağlanmalıdır.",
    checklist: [
      "Supabase Dashboard > Authentication > Policies ekranında 'RLS Disabled' uyarısı olan tek bir kullanıcı tablosu bırakma.",
      "AI'ın ürettiği migration dosyalarında USING (true) gibi her şeye izin veren politikaları mutlaka denetle.",
      "Gerçek testi her zaman iki farklı test hesabı (Ali ve Zeynep) ile çapraz veri isteği atarak doğrula.",
    ],
    aiAuditPrompt: `Projendeki tüm Supabase / PostgreSQL migration dosyalarını ve tablo şemalarını denetle:
1. Kullanıcı verisi içeren her tabloda ENABLE ROW LEVEL SECURITY açık mı kontrol et.
2. USING (true) veya herkese açık SELECT/DELETE politikaları varsa listele ve kaldır.
3. Her kullanıcı tablosu için auth.uid() = user_id tabanlı SELECT, INSERT, UPDATE ve DELETE (USING + WITH CHECK) politikalarını SQL migration olarak yaz.`,
  },
};
