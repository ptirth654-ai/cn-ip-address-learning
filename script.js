/* ==========================================================================
   IPVERSE – IP ADDRESSING & PROTOCOLS
   Vanilla JavaScript Application Logic
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. NAVIGATION, MOBILE HAMBURGER & LIVE SEARCH
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinksEl = document.getElementById("navLinks");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const searchInput = document.getElementById("siteSearchInput");
  const searchResultsEl = document.getElementById("searchResults");

  const SEARCH_INDEX = [
    { title: "Home & Overview", desc: "Welcome hero, core feature cards, and importance of IP", target: "#home" },
    { title: "Introduction to IP Protocol", desc: "Layer 3 definition, postal analogy, and IP packet structure", target: "#introduction" },
    { title: "IPv4 Addressing", desc: "32-bit dotted decimal, 192.168.1.1 octets, pros & cons", target: "#ipv4" },
    { title: "Classful Addressing (Class A–E)", desc: "Interactive table of ranges, masks, and Network/Host bits", target: "#classInspector" },
    { title: "Classless Addressing (CIDR)", desc: "Prefix notation /24, /16, and variable network bits", target: "#ipv4" },
    { title: "Reserved IPv4 Addresses", desc: "127.0.0.1, 0.0.0.0, 255.255.255.255, and RFC 1918 private IPs", target: "#ipv4" },
    { title: "Subnetting & Subnet Masking", desc: "Formulas, block size, and 4-subnet worked example", target: "#subnetting" },
    { title: "IPv6 Addressing", desc: "128-bit hex 8-group diagram, SLAAC, modes, and special prefixes", target: "#ipv6" },
    { title: "IPv4 vs IPv6 Comparison", desc: "Side-by-side comparison table across 9 key criteria", target: "#comparison" },
    { title: "Interactive Network Visualization", desc: "Click devices and watch IPv4, IPv6, and subnet packets flow", target: "#visualization" },
    { title: "IPv4 Subnet Calculator", desc: "Compute network, broadcast, wildcard, hosts, /31 & /32", target: "#calculator" },
    { title: "IP Address Explorer", desc: "Inspect IPv4/IPv6 version, validity, public/private & RFC status", target: "#explorer" },
    { title: "Interactive IP Quiz (20 Questions)", desc: "Test your knowledge with instant feedback and scoring", target: "#quiz" },
    { title: "Study Materials & GTU Notes", desc: "Definitions, solved numericals, revision table, and FAQs", target: "#study-materials" },
    { title: "About IPVERSE (DI03000051)", desc: "Diploma Engineering Computer Networks Semester 3 project details", target: "#about" }
  ];

  function toggleMobileMenu(forceClose) {
    const shouldOpen = forceClose === true ? false : !navLinksEl.classList.contains("open");
    navLinksEl.classList.toggle("open", shouldOpen);
    hamburgerBtn.classList.toggle("is-open", shouldOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(shouldOpen));
  }

  hamburgerBtn.addEventListener("click", () => toggleMobileMenu());

  navLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMobileMenu(true));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      toggleMobileMenu(true);
      searchResultsEl.classList.remove("open");
    }
  });

  // Active Navigation Highlighting on Scroll
  const trackedSectionIds = [
    "home",
    "introduction",
    "ipv4",
    "ipv6",
    "subnetting",
    "comparison",
    "calculator",
    "quiz",
    "about"
  ];

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
  );

  trackedSectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  // Live Search Functionality
  function renderSearchResults(query) {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      searchResultsEl.classList.remove("open");
      searchResultsEl.innerHTML = "";
      return;
    }

    const matches = SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.desc.toLowerCase().includes(trimmed)
    );

    if (matches.length === 0) {
      searchResultsEl.innerHTML = `<div class="search-empty">No matching topics found for "${escapeHtml(query)}".</div>`;
    } else {
      searchResultsEl.innerHTML = matches
        .map(
          (item) => `
          <button type="button" class="search-item" data-target="${item.target}">
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.desc)}</span>
          </button>`
        )
        .join("");
    }
    searchResultsEl.classList.add("open");
  }

  searchInput.addEventListener("input", (e) => renderSearchResults(e.target.value));
  searchInput.addEventListener("focus", (e) => {
    if (e.target.value.trim()) renderSearchResults(e.target.value);
  });

  searchResultsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".search-item");
    if (!btn) return;
    const targetSelector = btn.getAttribute("data-target");
    const targetEl = document.querySelector(targetSelector);
    searchResultsEl.classList.remove("open");
    toggleMobileMenu(true);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      targetEl.classList.remove("search-flash");
      void targetEl.offsetWidth;
      targetEl.classList.add("search-flash");
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#navSearchBox")) {
      searchResultsEl.classList.remove("open");
    }
  });

  /* ------------------------------------------------------------------------
     2. IPv4 CLASSFUL INSPECTOR & IPv6 COMPRESSION TOGGLE
     ------------------------------------------------------------------------ */
  const CLASS_DATA = {
    A: {
      name: "Class A",
      range: "1.0.0.0 – 126.255.255.255",
      mask: "255.0.0.0 (/8)",
      leadBits: "0 (1 bit)",
      netBits: "7 remaining (8 total Net bits)",
      hostBits: "24 Host bits",
      leadPct: 10,
      netPct: 22,
      hostPct: 68,
      note: "Up to 126 networks and 16,777,214 usable hosts per network."
    },
    B: {
      name: "Class B",
      range: "128.0.0.0 – 191.255.255.255",
      mask: "255.255.0.0 (/16)",
      leadBits: "10 (2 bits)",
      netBits: "14 remaining (16 total Net bits)",
      hostBits: "16 Host bits",
      leadPct: 12,
      netPct: 38,
      hostPct: 50,
      note: "Up to 16,384 networks and 65,534 usable hosts per network."
    },
    C: {
      name: "Class C",
      range: "192.0.0.0 – 223.255.255.255",
      mask: "255.255.255.0 (/24)",
      leadBits: "110 (3 bits)",
      netBits: "21 remaining (24 total Net bits)",
      hostBits: "8 Host bits",
      leadPct: 14,
      netPct: 61,
      hostPct: 25,
      note: "Over 2 million networks with 254 usable hosts per network."
    },
    D: {
      name: "Class D",
      range: "224.0.0.0 – 239.255.255.255",
      mask: "N/A (Multicast)",
      leadBits: "1110 (4 bits)",
      netBits: "28-bit Multicast Group ID",
      hostBits: "No Host ID",
      leadPct: 16,
      netPct: 84,
      hostPct: 0,
      note: "Used for one-to-many multicast groups (e.g., OSPF, IPTV)."
    },
    E: {
      name: "Class E",
      range: "240.0.0.0 – 255.255.255.255",
      mask: "N/A (Reserved)",
      leadBits: "1111 (4 bits)",
      netBits: "28 Reserved bits",
      hostBits: "Experimental Use",
      leadPct: 16,
      netPct: 84,
      hostPct: 0,
      note: "Reserved for future research and experimental networking."
    }
  };

  const classVisualBar = document.getElementById("classVisualBar");
  const classTabs = Array.from(document.querySelectorAll(".class-tab"));
  const classRows = Array.from(document.querySelectorAll("#classfulTable tbody tr"));

  function updateClassInspector(clsKey) {
    const info = CLASS_DATA[clsKey];
    if (!info || !classVisualBar) return;

    classTabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.class === clsKey));
    classRows.forEach((row) => row.classList.toggle("active-row", row.dataset.class === clsKey));

    const hostSegment =
      info.hostPct > 0
        ? `<div class="bit-host" style="width:${info.hostPct}%">${info.hostBits}</div>`
        : "";

    classVisualBar.innerHTML = `
      <div class="class-bar-summary">
        <span><strong>${info.name}</strong> &bull; Range: <code>${info.range}</code></span>
        <span>Default Mask: <code>${info.mask}</code></span>
      </div>
      <div class="bit-bar">
        <div class="bit-lead" style="width:${info.leadPct}%">${info.leadBits}</div>
        <div class="bit-net" style="width:${info.netPct}%">${info.netBits}</div>
        ${hostSegment}
      </div>
      <p class="mt-12" style="font-size:0.86rem;">${info.note}</p>
    `;
  }

  classTabs.forEach((btn) => {
    btn.addEventListener("click", () => updateClassInspector(btn.dataset.class));
  });
  classRows.forEach((row) => {
    row.addEventListener("click", () => updateClassInspector(row.dataset.class));
  });
  updateClassInspector("A");

  // IPv6 8-Group Full vs Compressed Toggle
  const ipv6CompressBtn = document.getElementById("ipv6CompressToggle");
  const ipv6NoteEl = document.getElementById("ipv6CompressionNote");
  const hextetValues = Array.from(document.querySelectorAll(".hextet-val"));
  let ipv6Compressed = false;

  if (ipv6CompressBtn) {
    ipv6CompressBtn.addEventListener("click", () => {
      ipv6Compressed = !ipv6Compressed;
      hextetValues.forEach((el) => {
        el.textContent = ipv6Compressed ? el.dataset.comp : el.dataset.full;
      });
      ipv6CompressBtn.textContent = ipv6Compressed
        ? "Show Full 8 Groups"
        : "Show Compressed Notation";
      ipv6NoteEl.innerHTML = ipv6Compressed
        ? `<strong>Compressed form:</strong> <code>2001:DB8:1::AB9:C0A8:102</code> (leading zeros omitted; contiguous <code>0000:0000</code> collapsed to <code>::</code>)`
        : `<strong>Full 128-bit form:</strong> <code>2001:0DB8:0001:0000:0000:0AB9:C0A8:0102</code> (8 groups &times; 16 bits = 128 bits)`;
    });
  }

  /* ------------------------------------------------------------------------
     3. INTERACTIVE NETWORK VISUALIZATION
     ------------------------------------------------------------------------ */
  const DEVICE_DETAILS = {
    computerA: {
      title: "Computer A (Source Host)",
      icon: "assets/icons/computer.svg",
      layer: "All Layers (Originates Data at Application & Layer 3)",
      role: "Creates the data payload and wraps it in an IP packet with its own Source IP and the target Destination IP.",
      ipv4: "192.168.1.10 /24",
      ipv6: "2001:db8:1::10 /64",
      handling: "Checks the destination against its subnet mask. If remote, forwards packet to its Default Gateway (Router)."
    },
    computerB: {
      title: "Computer B (Local Peer Host)",
      icon: "assets/icons/computer.svg",
      layer: "Endpoint Host (Layer 3 + Layer 2 NIC)",
      role: "Another workstation connected to the same Switch. Communicates directly with Computer A when on the same subnet.",
      ipv4: "192.168.1.140 /24",
      ipv6: "2001:db8:1::25 /64",
      handling: "Receives Ethernet frames directly via the Switch on local subnets, or via the Router if placed in a different subnet."
    },
    switch: {
      title: "Network Switch",
      icon: "assets/icons/switch.svg",
      layer: "Data Link Layer (Layer 2)",
      role: "Connects multiple devices within the same Local Area Network (LAN) and forwards frames using MAC addresses.",
      ipv4: "Transparent (Layer 2 Bridge)",
      ipv6: "Transparent (Layer 2 Bridge)",
      handling: "Does not route between different IP networks; learns MAC addresses in its CAM table and forwards frames to the target port or Router."
    },
    router: {
      title: "Core Router (Default Gateway)",
      icon: "assets/icons/router.svg",
      layer: "Network Layer (Layer 3)",
      role: "Connects distinct IP networks/subnets together and selects the optimal path using its routing table.",
      ipv4: "LAN: 192.168.1.1 | WAN: 203.0.113.1",
      ipv6: "LAN: 2001:db8:1::1 | WAN: 2001:db8:2::1",
      handling: "Inspects Destination IP, decrements TTL (IPv4) or Hop Limit (IPv6) by 1, and forwards the packet toward the destination network."
    },
    server: {
      title: "Destination Server",
      icon: "assets/icons/server.svg",
      layer: "Endpoint Server (Layers 3–7)",
      role: "Hosts web pages, APIs, or cloud services and responds to incoming client IP requests.",
      ipv4: "203.0.113.50 /24",
      ipv6: "2001:db8:2::50 /64",
      handling: "Verifies Destination IP matches its own interface, strips IP header, and delivers data to the listening server port."
    }
  };

  const vizTabs = Array.from(document.querySelectorAll(".viz-tab"));
  const vizNodes = Array.from(document.querySelectorAll(".viz-node"));
  const vizInspectorEl = document.getElementById("vizDeviceInspector");
  const vizModeBanner = document.getElementById("vizModeBanner");
  const vizSubpanel = document.getElementById("vizSubpanel");
  const vizPlayBtn = document.getElementById("vizPlayBtn");
  const vizReplayBtn = document.getElementById("vizReplayBtn");
  const vizPacket = document.getElementById("vizPacket");
  const vizPacketText = document.getElementById("vizPacketText");

  const ipCompA = document.getElementById("ipCompA");
  const ipCompB = document.getElementById("ipCompB");
  const ipRouter = document.getElementById("ipRouter");
  const ipServer = document.getElementById("ipServer");
  const zoneLeftLabel = document.getElementById("zoneLeftLabel");
  const zoneRightLabel = document.getElementById("zoneRightLabel");

  let currentVizMode = "ipv4";
  let selectedDevice = "computerA";
  let netHostPrefix = 24;
  let vizPlaying = true;
  let vizProgress = 0;
  let lastFrameTime = 0;

  // Waypoints for SVG packet animation
  const PATH_TO_SERVER = [
    { x: 95, y: 105 },
    { x: 248, y: 165 },
    { x: 394, y: 165 },
    { x: 632, y: 165 }
  ];

  const PATH_TO_COMP_B_DIRECT = [
    { x: 95, y: 105 },
    { x: 248, y: 165 },
    { x: 95, y: 228 }
  ];

  const PATH_TO_COMP_B_ROUTED = [
    { x: 95, y: 105 },
    { x: 248, y: 165 },
    { x: 394, y: 165 },
    { x: 248, y: 165 },
    { x: 95, y: 228 }
  ];

  function getActiveWaypoints() {
    if (currentVizMode === "nethost") {
      // Comp A = 192.168.1.10, Comp B = 192.168.1.140
      const sameSubnet = isSameSubnet(
        ipToUint32("192.168.1.10"),
        ipToUint32("192.168.1.140"),
        netHostPrefix
      );
      return sameSubnet ? PATH_TO_COMP_B_DIRECT : PATH_TO_COMP_B_ROUTED;
    }
    return PATH_TO_SERVER;
  }

  function renderDeviceInspector(deviceKey) {
    selectedDevice = deviceKey;
    const d = DEVICE_DETAILS[deviceKey];
    if (!d) return;

    vizNodes.forEach((n) => n.classList.toggle("selected", n.dataset.device === deviceKey));

    vizInspectorEl.innerHTML = `
      <div class="inspector-header">
        <img src="${d.icon}" alt="" width="44" height="44" />
        <div>
          <span class="card-badge badge-blue" style="margin-bottom:4px;">Selected Device</span>
          <h3 style="margin:0;font-size:1.08rem;">${d.title}</h3>
        </div>
      </div>
      <p style="font-size:0.9rem;">${d.role}</p>
      <div class="inspector-meta">
        <div class="inspector-row">
          <strong>OSI Layer</strong>
          <span>${d.layer}</span>
        </div>
        <div class="inspector-row">
          <strong>IPv4 Configuration</strong>
          <code>${d.ipv4}</code>
        </div>
        <div class="inspector-row">
          <strong>IPv6 Configuration</strong>
          <code>${d.ipv6}</code>
        </div>
        <div class="inspector-row">
          <strong>Packet Handling</strong>
          <span>${d.handling}</span>
        </div>
      </div>
    `;
  }

  function renderVizMode() {
    if (currentVizMode === "ipv4") {
      ipCompA.textContent = "192.168.1.10";
      ipCompB.textContent = "192.168.1.140";
      ipRouter.textContent = "192.168.1.1";
      ipServer.textContent = "203.0.113.50";
      zoneLeftLabel.textContent = "LAN Subnet A: 192.168.1.0/24";
      zoneRightLabel.textContent = "Remote Network: 203.0.113.0/24";
      vizPacketText.textContent = "IPv4 Pkt";
      vizModeBanner.textContent =
        "IPv4 Communication: Computer A (192.168.1.10) sends a 32-bit IPv4 packet through Switch & Router to Server (203.0.113.50).";
      vizSubpanel.innerHTML = `
        <strong>Active Packet Header (IPv4):</strong>
        <code>Src: 192.168.1.10</code> &rarr; <code>Dst: 203.0.113.50</code> &bull;
        <code>Version: 4</code> &bull; <code>Header: 20 Bytes</code> &bull; <code>TTL: 64 &rarr; 63 at Router</code>
      `;
    } else if (currentVizMode === "ipv6") {
      ipCompA.textContent = "2001:db8:1::10";
      ipCompB.textContent = "2001:db8:1::25";
      ipRouter.textContent = "2001:db8:1::1";
      ipServer.textContent = "2001:db8:2::50";
      zoneLeftLabel.textContent = "IPv6 LAN: 2001:db8:1::/64";
      zoneRightLabel.textContent = "Remote IPv6: 2001:db8:2::/64";
      vizPacketText.textContent = "IPv6 Pkt";
      vizModeBanner.textContent =
        "IPv6 Communication: Streamlined 40-byte fixed IPv6 header travels from 2001:db8:1::10 to 2001:db8:2::50 without NAT.";
      vizSubpanel.innerHTML = `
        <strong>Active Packet Header (IPv6):</strong>
        <code>Src: 2001:db8:1::10</code> &rarr; <code>Dst: 2001:db8:2::50</code> &bull;
        <code>Version: 6</code> &bull; <code>Fixed Header: 40 Bytes</code> &bull; <code>Hop Limit: 64</code>
      `;
    } else if (currentVizMode === "nethost") {
      const a = "192.168.1.10";
      const b = "192.168.1.140";
      const same = isSameSubnet(ipToUint32(a), ipToUint32(b), netHostPrefix);
      const netPct = Math.round((netHostPrefix / 32) * 100);
      const hostPct = 100 - netPct;

      ipCompA.textContent = `${a}/${netHostPrefix}`;
      ipCompB.textContent = `${b}/${netHostPrefix}`;
      ipRouter.textContent = "192.168.1.1";
      ipServer.textContent = "203.0.113.50";
      zoneLeftLabel.textContent = `Prefix /${netHostPrefix} (${same ? "Same Subnet" : "Different Subnets!"})`;
      zoneRightLabel.textContent = "External Network";
      vizPacketText.textContent = same ? "L2 Direct" : "Via Router";
      vizModeBanner.textContent = same
        ? `Prefix /${netHostPrefix}: ${a} and ${b} share the same Network Portion — Switch delivers directly without Router!`
        : `Prefix /${netHostPrefix}: ${a} and ${b} are in DIFFERENT subnets — packet must travel through the Router!`;

      vizSubpanel.innerHTML = `
        <div class="cidr-slider-row">
          <label for="vizCidrRange"><strong>Adjust Prefix Length:</strong> <code>/${netHostPrefix}</code></label>
          <input type="range" id="vizCidrRange" min="16" max="30" value="${netHostPrefix}" />
          <span>Mask: <code>${uint32ToIp(prefixToMaskUint32(netHostPrefix))}</code></span>
        </div>
        <div class="bit-bar">
          <div class="bit-net" style="width:${netPct}%">Network Portion (${netHostPrefix} bits)</div>
          <div class="bit-host" style="width:${hostPct}%">Host (${32 - netHostPrefix} bits)</div>
        </div>
      `;

      const slider = document.getElementById("vizCidrRange");
      slider.addEventListener("input", (e) => {
        netHostPrefix = Number(e.target.value);
        renderVizMode();
      });
    } else if (currentVizMode === "subnetting") {
      ipCompA.textContent = "192.168.10.10/26";
      ipCompB.textContent = "192.168.10.25/26";
      ipRouter.textContent = "192.168.10.1/.65";
      ipServer.textContent = "192.168.10.80/26";
      zoneLeftLabel.textContent = "Subnet 1: 192.168.10.0/26 (.1–.62)";
      zoneRightLabel.textContent = "Subnet 2: 192.168.10.64/26 (.65–.126)";
      vizPacketText.textContent = "Sub 1 -> 2";
      vizModeBanner.textContent =
        "Subnetting Demo: 192.168.10.0/24 is split into /26 subnets (block size 64). Router bridges Subnet 1 to Subnet 2 Server.";
      vizSubpanel.innerHTML = `
        <strong>Subnet Routing Summary:</strong>
        Subnet 1 (<code>192.168.10.0/26</code>) sends packet via Gateway <code>192.168.10.1</code>
        &rarr; Router forwards to Subnet 2 (<code>192.168.10.64/26</code>) Server <code>192.168.10.80</code>.
      `;
    }
  }

  function animatePacket(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = (timestamp - lastFrameTime) / 1000;
    lastFrameTime = timestamp;

    if (vizPlaying && vizPacket) {
      vizProgress = (vizProgress + dt * 0.28) % 1;
      const pts = getActiveWaypoints();
      const totalSegs = pts.length - 1;
      const scaled = vizProgress * totalSegs;
      const segIdx = Math.min(Math.floor(scaled), totalSegs - 1);
      const localT = scaled - segIdx;
      const p1 = pts[segIdx];
      const p2 = pts[segIdx + 1];
      const x = p1.x + (p2.x - p1.x) * localT;
      const y = p1.y + (p2.y - p1.y) * localT;
      vizPacket.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    }

    requestAnimationFrame(animatePacket);
  }

  vizTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      currentVizMode = tab.dataset.mode;
      vizTabs.forEach((t) => t.classList.toggle("active", t === tab));
      vizProgress = 0;
      renderVizMode();
    });
  });

  vizNodes.forEach((node) => {
    node.addEventListener("click", () => renderDeviceInspector(node.dataset.device));
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        renderDeviceInspector(node.dataset.device);
      }
    });
  });

  vizPlayBtn.addEventListener("click", () => {
    vizPlaying = !vizPlaying;
    vizPlayBtn.textContent = vizPlaying ? "Pause Packet" : "Play Packet";
  });

  vizReplayBtn.addEventListener("click", () => {
    vizProgress = 0;
    vizPlaying = true;
    vizPlayBtn.textContent = "Pause Packet";
  });

  renderDeviceInspector("computerA");
  renderVizMode();
  requestAnimationFrame(animatePacket);

  /* ------------------------------------------------------------------------
     4. IPv4 BITWISE HELPERS & INTERACTIVE SUBNET CALCULATOR
     ------------------------------------------------------------------------ */
  function parseStrictIPv4(str) {
    const clean = String(str || "").trim();
    const parts = clean.split(".");
    if (parts.length !== 4) return null;
    const octets = [];
    for (const part of parts) {
      if (!/^\d+$/.test(part)) return null;
      if (part.length > 1 && part.startsWith("0")) return null;
      const num = Number(part);
      if (num < 0 || num > 255) return null;
      octets.push(num);
    }
    return octets;
  }

  function ipToUint32(str) {
    const octets = parseStrictIPv4(str);
    if (!octets) return null;
    return (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
  }

  function uint32ToIp(val) {
    return [
      (val >>> 24) & 255,
      (val >>> 16) & 255,
      (val >>> 8) & 255,
      val & 255
    ].join(".");
  }

  function uint32ToBinaryDotted(val) {
    return [
      ((val >>> 24) & 255).toString(2).padStart(8, "0"),
      ((val >>> 16) & 255).toString(2).padStart(8, "0"),
      ((val >>> 8) & 255).toString(2).padStart(8, "0"),
      (val & 255).toString(2).padStart(8, "0")
    ].join(".");
  }

  function prefixToMaskUint32(prefix) {
    if (prefix === 0) return 0;
    return ((0xffffffff << (32 - prefix)) >>> 0);
  }

  function parseMaskOrPrefix(input) {
    const clean = String(input || "").trim();
    if (!clean) return { error: "Please enter a subnet mask (e.g. 255.255.255.0) or CIDR prefix (e.g. /24)." };

    // Check CIDR notation like "/24" or "24"
    const cidrMatch = clean.match(/^\/?(\d{1,2})$/);
    if (cidrMatch) {
      const prefix = Number(cidrMatch[1]);
      if (prefix < 0 || prefix > 32) {
        return { error: "CIDR prefix must be between /0 and /32." };
      }
      return { prefix, maskUint: prefixToMaskUint32(prefix) };
    }

    // Check dotted-decimal subnet mask
    const maskUint = ipToUint32(clean);
    if (maskUint === null) {
      return { error: "Invalid subnet mask or CIDR format. Use e.g. /24, 24, or 255.255.255.0." };
    }

    // Verify contiguous 1s followed by 0s
    const bin = maskUint.toString(2).padStart(32, "0");
    if (!/^1*0*$/.test(bin)) {
      return { error: "Subnet mask must have contiguous 1 bits followed by 0 bits (e.g., 255.255.255.192)." };
    }
    const prefix = bin.indexOf("0") === -1 ? 32 : bin.indexOf("0");
    return { prefix, maskUint };
  }

  function isSameSubnet(ipA, ipB, prefix) {
    const mask = prefixToMaskUint32(prefix);
    return ((ipA & mask) >>> 0) === ((ipB & mask) >>> 0);
  }

  function getIpv4Class(firstOctet) {
    if (firstOctet <= 126) return "Class A";
    if (firstOctet === 127) return "Loopback (127.x)";
    if (firstOctet <= 191) return "Class B";
    if (firstOctet <= 223) return "Class C";
    if (firstOctet <= 239) return "Class D (Multicast)";
    return "Class E (Experimental)";
  }

  function calculateSubnet(ipStr, maskStr) {
    const ipUint = ipToUint32(ipStr);
    if (ipUint === null) {
      return { error: "Invalid IPv4 address. Enter 4 octets between 0 and 255 (e.g., 192.168.1.45)." };
    }

    const maskParsed = parseMaskOrPrefix(maskStr);
    if (maskParsed.error) {
      return { error: maskParsed.error };
    }

    const { prefix, maskUint } = maskParsed;
    const wildcardUint = (~maskUint) >>> 0;
    const networkUint = (ipUint & maskUint) >>> 0;
    const broadcastUint = (networkUint | wildcardUint) >>> 0;
    const totalAddresses = Math.pow(2, 32 - prefix);

    let firstHost = "";
    let lastHost = "";
    let usableHosts = 0;
    let broadcastDisplay = uint32ToIp(broadcastUint);
    let edgeNote = "";

    if (prefix === 32) {
      usableHosts = 1;
      firstHost = uint32ToIp(networkUint);
      lastHost = uint32ToIp(networkUint);
      broadcastDisplay = "N/A (Single Host /32)";
      edgeNote = "Boundary Case /32: Single host route (1 usable address, no separate network/broadcast split).";
    } else if (prefix === 31) {
      usableHosts = 2;
      firstHost = uint32ToIp(networkUint);
      lastHost = uint32ToIp((networkUint + 1) >>> 0);
      broadcastDisplay = "N/A (RFC 3021 PtP)";
      edgeNote = "Boundary Case /31 (RFC 3021): Point-to-point router link where both addresses are usable hosts.";
    } else {
      usableHosts = totalAddresses - 2;
      firstHost = uint32ToIp((networkUint + 1) >>> 0);
      lastHost = uint32ToIp((broadcastUint - 1) >>> 0);
    }

    const firstOctet = (ipUint >>> 24) & 255;
    return {
      ip: uint32ToIp(ipUint),
      prefix,
      network: uint32ToIp(networkUint),
      broadcast: broadcastDisplay,
      mask: `${uint32ToIp(maskUint)} (/${prefix})`,
      maskOnly: uint32ToIp(maskUint),
      wildcard: uint32ToIp(wildcardUint),
      addressClass: getIpv4Class(firstOctet),
      firstHost,
      lastHost,
      usableHosts: usableHosts.toLocaleString("en-US"),
      totalAddresses: totalAddresses.toLocaleString("en-US"),
      ipBinary: uint32ToBinaryDotted(ipUint),
      maskBinary: uint32ToBinaryDotted(maskUint),
      edgeNote
    };
  }

  // Calculator DOM Wiring
  const calcForm = document.getElementById("subnetCalcForm");
  const calcIpInput = document.getElementById("calcIpInput");
  const calcMaskInput = document.getElementById("calcMaskInput");
  const calcCidrSelect = document.getElementById("calcCidrSelect");
  const calcErrorMsg = document.getElementById("calcErrorMsg");
  const calcResetBtn = document.getElementById("calcResetBtn");
  const calcCopyBtn = document.getElementById("calcCopyBtn");
  const calcCopyFeedback = document.getElementById("calcCopyFeedback");
  const calcEdgeNote = document.getElementById("calcEdgeNote");

  // Populate CIDR dropdown /0 to /32
  for (let p = 0; p <= 32; p++) {
    const opt = document.createElement("option");
    opt.value = `/${p}`;
    opt.textContent = `/${p} — ${uint32ToIp(prefixToMaskUint32(p))}`;
    if (p === 24) opt.selected = true;
    calcCidrSelect.appendChild(opt);
  }

  function renderSubnetResults(result) {
    if (result.error) {
      calcErrorMsg.textContent = result.error;
      calcErrorMsg.hidden = false;
      return;
    }
    calcErrorMsg.hidden = true;

    document.getElementById("resNetwork").textContent = result.network;
    document.getElementById("resBroadcast").textContent = result.broadcast;
    document.getElementById("resMask").textContent = result.mask;
    document.getElementById("resWildcard").textContent = result.wildcard;
    document.getElementById("resClass").textContent = result.addressClass;
    document.getElementById("resFirstHost").textContent = result.firstHost;
    document.getElementById("resLastHost").textContent = result.lastHost;
    document.getElementById("resUsableHosts").textContent = result.usableHosts;
    document.getElementById("resTotalAddrs").textContent = result.totalAddresses;
    document.getElementById("resIpBinary").textContent = result.ipBinary;
    document.getElementById("resMaskBinary").textContent = result.maskBinary;

    calcCidrSelect.value = `/${result.prefix}`;

    if (result.edgeNote) {
      calcEdgeNote.textContent = result.edgeNote;
      calcEdgeNote.hidden = false;
    } else {
      calcEdgeNote.hidden = true;
    }
  }

  function runCalculator() {
    calcCopyFeedback.textContent = "";
    const res = calculateSubnet(calcIpInput.value, calcMaskInput.value);
    renderSubnetResults(res);
  }

  calcForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runCalculator();
  });

  calcCidrSelect.addEventListener("change", () => {
    calcMaskInput.value = calcCidrSelect.value;
    runCalculator();
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      calcIpInput.value = btn.dataset.ip;
      calcMaskInput.value = btn.dataset.mask;
      runCalculator();
    });
  });

  calcResetBtn.addEventListener("click", () => {
    calcIpInput.value = "192.168.1.45";
    calcMaskInput.value = "/24";
    calcCidrSelect.value = "/24";
    calcCopyFeedback.textContent = "";
    runCalculator();
  });

  calcCopyBtn.addEventListener("click", () => {
    const res = calculateSubnet(calcIpInput.value, calcMaskInput.value);
    if (res.error) {
      calcErrorMsg.textContent = res.error;
      calcErrorMsg.hidden = false;
      return;
    }
    const summary = [
      `IPVERSE IPv4 Subnet Calculator Result`,
      `Input IP: ${res.ip}`,
      `Network Address: ${res.network}`,
      `Broadcast Address: ${res.broadcast}`,
      `Subnet Mask: ${res.mask}`,
      `Wildcard Mask: ${res.wildcard}`,
      `Address Class: ${res.addressClass}`,
      `First Usable Host: ${res.firstHost}`,
      `Last Usable Host: ${res.lastHost}`,
      `Usable Hosts: ${res.usableHosts}`,
      `Total Addresses: ${res.totalAddresses}`
    ].join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(
        () => {
          calcCopyFeedback.textContent = "Copied subnet calculation results to clipboard!";
        },
        () => {
          fallbackCopy(summary);
        }
      );
    } else {
      fallbackCopy(summary);
    }
  });

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      calcCopyFeedback.textContent = "Copied subnet calculation results to clipboard!";
    } catch (err) {
      calcCopyFeedback.textContent = "Unable to copy automatically — please copy from cards.";
    }
    document.body.removeChild(ta);
  }

  runCalculator();

  /* ------------------------------------------------------------------------
     5. IP ADDRESS EXPLORER (IPv4 + IPv6 PARSER & CLASSIFIER)
     ------------------------------------------------------------------------ */
  function expandIPv6(addr) {
    const clean = String(addr || "").trim().toLowerCase();
    if (!clean || clean.includes(":::") || clean.includes(".")) return null;
    if (!/^[0-9a-f:]+$/.test(clean)) return null;

    const doubleSplit = clean.split("::");
    if (doubleSplit.length > 2) return null;

    let groups = [];
    if (doubleSplit.length === 2) {
      const left = doubleSplit[0] ? doubleSplit[0].split(":") : [];
      const right = doubleSplit[1] ? doubleSplit[1].split(":") : [];
      if (left.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
      if (right.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
      const missing = 8 - (left.length + right.length);
      if (missing < 1) return null;
      groups = [...left, ...Array(missing).fill("0"), ...right];
    } else {
      const parts = clean.split(":");
      if (parts.length !== 8) return null;
      if (parts.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
      groups = parts;
    }

    return groups.map((g) => g.padStart(4, "0"));
  }

  function compressIPv6(paddedGroups) {
    const stripped = paddedGroups.map((g) => g.replace(/^0+/, "") || "0");
    let bestStart = -1;
    let bestLen = 0;
    let curStart = -1;
    let curLen = 0;

    for (let i = 0; i < 8; i++) {
      if (stripped[i] === "0") {
        if (curStart === -1) curStart = i;
        curLen++;
        if (curLen > bestLen) {
          bestLen = curLen;
          bestStart = curStart;
        }
      } else {
        curStart = -1;
        curLen = 0;
      }
    }

    if (bestLen < 2) return stripped.join(":");
    const left = stripped.slice(0, bestStart).join(":");
    const right = stripped.slice(bestStart + bestLen).join(":");
    return `${left}::${right}`;
  }

  function analyzeIpAddress(rawInput) {
    const clean = String(rawInput || "").trim();

    // Check IPv4 first
    const v4Octets = parseStrictIPv4(clean);
    if (v4Octets) {
      const [o1, o2, o3, o4] = v4Octets;
      const uint = ipToUint32(clean);
      const bin = uint32ToBinaryDotted(uint);
      const cls = getIpv4Class(o1);

      let category = `Unicast (${cls})`;
      let scope = "Public";
      let special = "Standard Publicly Routable IPv4";

      if (o1 === 0) {
        category = "Unspecified / This Network";
        scope = "Special-Purpose (Non-Routable)";
        special = "RFC 1122 — 0.0.0.0/8 (Default / Source-only before DHCP)";
      } else if (o1 === 127) {
        category = "Loopback";
        scope = "Special-Purpose (Host-Local)";
        special = "RFC 1122 — 127.0.0.0/8 (Localhost TCP/IP Stack Testing)";
      } else if (o1 === 255 && o2 === 255 && o3 === 255 && o4 === 255) {
        category = "Limited Broadcast";
        scope = "Special-Purpose (LAN Broadcast)";
        special = "RFC 919 — Reaches all hosts on local network segment";
      } else if (
        o1 === 10 ||
        (o1 === 172 && o2 >= 16 && o2 <= 31) ||
        (o1 === 192 && o2 === 168)
      ) {
        category = `Private Unicast (${cls})`;
        scope = "Private (RFC 1918)";
        special = "Reserved for internal LANs; requires NAT for Internet access";
      } else if (o1 === 169 && o2 === 254) {
        category = "Link-Local (APIPA)";
        scope = "Private / Link-Local";
        special = "RFC 3927 — Auto-assigned when DHCP server is unavailable";
      } else if (o1 === 100 && o2 >= 64 && o2 <= 127) {
        category = "Shared Address Space";
        scope = "Private / Carrier-Grade NAT";
        special = "RFC 6598 — 100.64.0.0/10 ISP CGNAT block";
      } else if (
        (o1 === 192 && o2 === 0 && o3 === 2) ||
        (o1 === 198 && o2 === 51 && o3 === 100) ||
        (o1 === 203 && o2 === 0 && o3 === 113)
      ) {
        category = "Documentation / Example";
        scope = "Special-Purpose (Non-Routable)";
        special = "RFC 5737 — Reserved for textbooks, labs & documentation";
      } else if (o1 >= 224 && o1 <= 239) {
        category = "Multicast (Class D)";
        scope = "Special-Purpose (Group Addressing)";
        special = "RFC 5771 — 224.0.0.0/4 Multicast group traffic";
      } else if (o1 >= 240) {
        category = "Reserved / Experimental (Class E)";
        scope = "Special-Purpose (Reserved)";
        special = "RFC 1112 — 240.0.0.0/4 Reserved for future/research use";
      }

      return {
        valid: true,
        version: "IPv4",
        format: "Dotted Decimal (32-bit, 4 Octets)",
        category,
        scope,
        special,
        normalized: clean,
        extra: `Binary: ${bin}`
      };
    }

    // Check IPv6
    const v6Groups = expandIPv6(clean);
    if (v6Groups) {
      const fullHex = v6Groups.join(":");
      const compressed = compressIPv6(v6Groups);
      const firstHex = parseInt(v6Groups[0], 16);
      const secondHex = parseInt(v6Groups[1], 16);
      const allZeroFirst7 = v6Groups.slice(0, 7).every((g) => g === "0000");

      let category = "IPv6 Unicast";
      let scope = "Public / Global";
      let special = "Standard IPv6 Address";

      if (allZeroFirst7 && v6Groups[7] === "0001") {
        category = "Loopback Address";
        scope = "Special-Purpose (Host-Local)";
        special = "RFC 4291 — ::1/128 (Equivalent to IPv4 127.0.0.1)";
      } else if (allZeroFirst7 && v6Groups[7] === "0000") {
        category = "Unspecified Address";
        scope = "Special-Purpose";
        special = "RFC 4291 — ::/128 (Equivalent to IPv4 0.0.0.0)";
      } else if ((firstHex & 0xff00) === 0xff00) {
        category = "Multicast Address";
        scope = "Special-Purpose (One-to-Many)";
        special = "RFC 4291 — ff00::/8 Multicast group prefix";
      } else if ((firstHex & 0xffc0) === 0xfe80) {
        category = "Link-Local Unicast";
        scope = "Private to Local Link";
        special = "RFC 4291 — fe80::/10 (Non-routable past local router)";
      } else if ((firstHex & 0xfe00) === 0xfc00) {
        category = "Unique Local Address (ULA)";
        scope = "Private (RFC 4193)";
        special = "fc00::/7 — Equivalent to IPv4 private LAN ranges";
      } else if (firstHex === 0x2001 && secondHex === 0x0db8) {
        category = "Documentation Prefix";
        scope = "Special-Purpose (Non-Routable)";
        special = "RFC 3849 — 2001:db8::/32 Reserved for examples & teaching";
      } else if (firstHex >= 0x2000 && firstHex <= 0x3fff) {
        category = "Global Unicast";
        scope = "Public (Globally Routable)";
        special = "RFC 4291 — 2000::/3 Public Internet IPv6 range";
      }

      return {
        valid: true,
        version: "IPv6",
        format: "Hexadecimal Colon-Separated (128-bit, 8 Groups)",
        category,
        scope,
        special,
        normalized: compressed,
        extra: `Expanded 128-bit: ${fullHex}`
      };
    }

    return {
      valid: false,
      version: "Unknown / Invalid",
      format: "Invalid IP Syntax",
      category: "N/A",
      scope: "N/A",
      special: "Check octets (0–255 for IPv4) or hex hextets (for IPv6)",
      normalized: clean || "(empty)",
      extra: "Example valid inputs: 192.168.1.1, 8.8.8.8, fe80::1, 2001:db8::1"
    };
  }

  const explorerForm = document.getElementById("explorerForm");
  const explorerIpInput = document.getElementById("explorerIpInput");

  function renderExplorer(addr) {
    const info = analyzeIpAddress(addr);
    const validityEl = document.getElementById("expValidity");

    document.getElementById("expVersion").textContent = info.version;
    validityEl.textContent = info.valid ? "Valid Address" : "Invalid Address";
    validityEl.classList.toggle("highlight-green", info.valid);
    validityEl.classList.toggle("highlight-red", !info.valid);

    document.getElementById("expFormat").textContent = info.format;
    document.getElementById("expCategory").textContent = info.category;
    document.getElementById("expScope").textContent = info.scope;
    document.getElementById("expSpecial").textContent = info.special;
    document.getElementById("expNormalized").textContent = info.normalized;
    document.getElementById("expBinaryOrExpanded").textContent = info.extra;
  }

  explorerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    renderExplorer(explorerIpInput.value);
  });

  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      explorerIpInput.value = chip.dataset.ip;
      renderExplorer(chip.dataset.ip);
    });
  });

  renderExplorer("192.168.1.1");

  /* ------------------------------------------------------------------------
     6. INTERACTIVE 20-QUESTION QUIZ
     ------------------------------------------------------------------------ */
  const QUIZ_QUESTIONS = [
    {
      topic: "IP Protocol",
      question: "At which layer of the OSI model does the Internet Protocol (IP) primarily operate?",
      options: ["Physical Layer (Layer 1)", "Data Link Layer (Layer 2)", "Network Layer (Layer 3)", "Transport Layer (Layer 4)"],
      correct: 2,
      explain: "IP operates at the Network Layer (Layer 3), providing logical addressing and routing packets between networks."
    },
    {
      topic: "IP Protocol",
      question: "Which statement accurately describes the delivery characteristic of the IP protocol?",
      options: [
        "Connection-oriented and guaranteed delivery",
        "Connectionless and best-effort delivery",
        "Circuit-switched physical delivery",
        "Encrypted session-oriented delivery"
      ],
      correct: 1,
      explain: "IP is connectionless and best-effort; higher-layer protocols like TCP add reliability and acknowledgments."
    },
    {
      topic: "IP Protocol",
      question: "What is the purpose of the TTL (Time to Live) field inside an IPv4 packet header?",
      options: [
        "To measure bandwidth speed in Mbps",
        "To prevent packets from looping infinitely across routers",
        "To encrypt the packet payload",
        "To assign a MAC address automatically"
      ],
      correct: 1,
      explain: "Each router decrements TTL by 1; if TTL reaches 0, the packet is discarded so routing loops cannot circulate forever."
    },
    {
      topic: "IPv4",
      question: "How many total bits are in an IPv4 address, and how are they grouped?",
      options: [
        "16 bits grouped into 2 octets",
        "32 bits grouped into 4 octets of 8 bits each",
        "64 bits grouped into 4 groups of 16 bits",
        "128 bits grouped into 8 hextets"
      ],
      correct: 1,
      explain: "An IPv4 address is 32 bits long, divided into four 8-bit octets written in dotted decimal notation."
    },
    {
      topic: "IPv4",
      question: "Approximately how many total unique IPv4 addresses exist theoretically (2^32)?",
      options: ["65,536", "16.7 million", "4.29 billion", "3.4 x 10^38"],
      correct: 2,
      explain: "2^32 equals 4,294,967,296 (~4.29 billion) total addresses."
    },
    {
      topic: "IPv4",
      question: "Which of the following is an INVALID IPv4 address?",
      options: ["192.168.0.254", "10.0.0.1", "172.300.12.5", "8.8.4.4"],
      correct: 2,
      explain: "Each IPv4 octet must lie between 0 and 255; 300 exceeds the maximum 8-bit value of 255."
    },
    {
      topic: "IP Classes",
      question: "Which IPv4 address class does 172.16.45.10 belong to in classful addressing?",
      options: ["Class A", "Class B", "Class C", "Class D"],
      correct: 1,
      explain: "Class B addresses have a first octet ranging from 128 to 191, and 172 falls in that range."
    },
    {
      topic: "IP Classes",
      question: "What are the leading binary bits of a Class C IPv4 address?",
      options: ["0", "10", "110", "1110"],
      correct: 2,
      explain: "Class A starts with 0, Class B with 10, Class C with 110, Class D with 1110, and Class E with 1111."
    },
    {
      topic: "IP Classes",
      question: "Class D IPv4 addresses (224.0.0.0 – 239.255.255.255) are reserved for what purpose?",
      options: ["Large enterprise LANs", "Multicast communication", "Loopback testing", "Experimental research"],
      correct: 1,
      explain: "Class D addresses identify multicast groups for one-to-many delivery such as OSPF updates and streaming."
    },
    {
      topic: "Subnet Masks",
      question: "What is the default subnet mask for a Class C IPv4 network?",
      options: ["255.0.0.0", "255.255.0.0", "255.255.255.0", "255.255.255.192"],
      correct: 2,
      explain: "Class C uses 24 network bits and 8 host bits by default, giving the subnet mask 255.255.255.0 (/24)."
    },
    {
      topic: "Subnet Masks",
      question: "Which CIDR prefix corresponds to the subnet mask 255.255.255.192?",
      options: ["/24", "/25", "/26", "/27"],
      correct: 2,
      explain: "192 in binary is 11000000 (2 network bits in the 4th octet), so 24 + 2 = /26."
    },
    {
      topic: "Subnet Masks",
      question: "What is the wildcard mask corresponding to the subnet mask 255.255.255.224 (/27)?",
      options: ["0.0.0.31", "0.0.0.63", "0.0.0.255", "0.0.15.255"],
      correct: 0,
      explain: "Wildcard mask = 255.255.255.255 minus subnet mask = 0.0.0.(255 - 224) = 0.0.0.31."
    },
    {
      topic: "Subnetting",
      question: "How many usable host addresses are available in a /26 IPv4 subnet?",
      options: ["30", "62", "64", "126"],
      correct: 1,
      explain: "A /26 leaves 32 - 26 = 6 host bits. Usable hosts = 2^6 - 2 = 64 - 2 = 62."
    },
    {
      topic: "Subnetting",
      question: "What is the Network Address and Broadcast Address of 192.168.10.75/26?",
      options: [
        "Network: 192.168.10.0, Broadcast: 192.168.10.63",
        "Network: 192.168.10.64, Broadcast: 192.168.10.127",
        "Network: 192.168.10.64, Broadcast: 192.168.10.95",
        "Network: 192.168.10.0, Broadcast: 192.168.10.255"
      ],
      correct: 1,
      explain: "Block size for /26 is 64 (0, 64, 128...). 75 lies in 64–127, so Network = .64 and Broadcast = .127."
    },
    {
      topic: "Subnetting",
      question: "What is special about a /31 IPv4 subnet (RFC 3021)?",
      options: [
        "It provides 4 usable host addresses",
        "It is reserved for Class D multicast",
        "It allows 2 usable addresses for point-to-point router links",
        "It represents the entire Internet"
      ],
      correct: 2,
      explain: "RFC 3021 allows /31 subnets on point-to-point links to use both addresses as valid hosts without wasting IPs."
    },
    {
      topic: "Reserved Addresses",
      question: "What is the purpose of the reserved IPv4 address 127.0.0.1?",
      options: [
        "Default gateway for Class A",
        "Limited network broadcast",
        "Loopback address for testing the local host TCP/IP stack",
        "Public DNS root server"
      ],
      correct: 2,
      explain: "127.0.0.1 is the IPv4 loopback address used to verify local networking software and services."
    },
    {
      topic: "Reserved Addresses",
      question: "Which of the following IPv4 blocks is an RFC 1918 Private IP range?",
      options: ["11.0.0.0/8", "172.16.0.0/12", "192.0.2.0/24", "198.51.100.0/24"],
      correct: 1,
      explain: "RFC 1918 private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16.x.x – 172.31.x.x), and 192.168.0.0/16."
    },
    {
      topic: "IPv6",
      question: "How many bits and how many colon-separated hexadecimal groups make up an IPv6 address?",
      options: [
        "64 bits in 4 groups",
        "96 bits in 6 groups",
        "128 bits in 8 groups of 16 bits",
        "256 bits in 16 groups"
      ],
      correct: 2,
      explain: "IPv6 addresses are 128 bits long, written as 8 groups of 4 hexadecimal digits (16 bits per group)."
    },
    {
      topic: "IPv6",
      question: "Which IPv6 address type uses the prefix fe80::/10 for communication within the same local link?",
      options: ["Global Unicast", "Link-Local", "Multicast", "Loopback"],
      correct: 1,
      explain: "fe80::/10 is reserved for IPv6 Link-Local addresses, automatically generated on interfaces for local link traffic."
    },
    {
      topic: "IPv6",
      question: "Which addressing mode does IPv6 eliminate completely compared to IPv4?",
      options: ["Unicast", "Multicast", "Anycast", "Broadcast"],
      correct: 3,
      explain: "IPv6 has no broadcast addressing; it uses Multicast (ff00::/8) and Anycast instead to reduce network noise."
    }
  ];

  const quizActiveView = document.getElementById("quizActiveView");
  const quizResultView = document.getElementById("quizResultView");
  const quizProgressText = document.getElementById("quizProgressText");
  const quizTopicBadge = document.getElementById("quizTopicBadge");
  const quizLiveScore = document.getElementById("quizLiveScore");
  const quizProgressFill = document.getElementById("quizProgressFill");
  const quizQuestionText = document.getElementById("quizQuestionText");
  const quizOptionsEl = document.getElementById("quizOptions");
  const quizFeedbackEl = document.getElementById("quizFeedback");
  const quizFeedbackTitle = document.getElementById("quizFeedbackTitle");
  const quizFeedbackExplain = document.getElementById("quizFeedbackExplain");
  const quizPrevBtn = document.getElementById("quizPrevBtn");
  const quizNextBtn = document.getElementById("quizNextBtn");
  const quizDotsEl = document.getElementById("quizDots");
  const quizRestartBtn = document.getElementById("quizRestartBtn");
  const quizReviewBtn = document.getElementById("quizReviewBtn");

  let quizIndex = 0;
  let userAnswers = Array(QUIZ_QUESTIONS.length).fill(null);

  function computeQuizScore() {
    return userAnswers.reduce((acc, ans, idx) => {
      return acc + (ans === QUIZ_QUESTIONS[idx].correct ? 1 : 0);
    }, 0);
  }

  function renderQuizQuestion() {
    const q = QUIZ_QUESTIONS[quizIndex];
    const selected = userAnswers[quizIndex];
    const isAnswered = selected !== null;
    const score = computeQuizScore();
    const letters = ["A", "B", "C", "D"];

    quizActiveView.hidden = false;
    quizResultView.hidden = true;

    quizProgressText.textContent = `Question ${quizIndex + 1} of ${QUIZ_QUESTIONS.length}`;
    quizTopicBadge.textContent = q.topic;
    quizLiveScore.textContent = String(score);
    quizProgressFill.style.width = `${((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`;
    quizQuestionText.textContent = q.question;

    quizOptionsEl.innerHTML = q.options
      .map((optText, optIdx) => {
        let extraClass = "";
        if (isAnswered) {
          if (optIdx === q.correct) extraClass = "is-correct";
          else if (optIdx === selected) extraClass = "is-wrong";
        }
        return `
          <button
            type="button"
            class="quiz-option ${extraClass}"
            data-opt="${optIdx}"
            ${isAnswered ? "disabled" : ""}
          >
            <span class="quiz-option-letter">${letters[optIdx]}</span>
            <span>${escapeHtml(optText)}</span>
          </button>
        `;
      })
      .join("");

    if (isAnswered) {
      const ok = selected === q.correct;
      quizFeedbackEl.hidden = false;
      quizFeedbackEl.className = `quiz-feedback ${ok ? "correct" : "wrong"}`;
      quizFeedbackTitle.textContent = ok
        ? "Correct!"
        : `Incorrect — Correct Answer: ${letters[q.correct]}`;
      quizFeedbackExplain.textContent = q.explain;
    } else {
      quizFeedbackEl.hidden = true;
    }

    quizPrevBtn.disabled = quizIndex === 0;
    quizNextBtn.textContent =
      quizIndex === QUIZ_QUESTIONS.length - 1 ? "Finish Quiz ✓" : "Next Question →";

    // Question jump dots
    quizDotsEl.innerHTML = QUIZ_QUESTIONS.map((item, i) => {
      let cls = "quiz-dot";
      if (i === quizIndex) cls += " current";
      else if (userAnswers[i] !== null) {
        cls += userAnswers[i] === item.correct ? " answered-ok" : " answered-bad";
      }
      return `<button type="button" class="${cls}" data-q="${i}" title="Question ${i + 1}">${i + 1}</button>`;
    }).join("");
  }

  function showQuizResults() {
    const score = computeQuizScore();
    const total = QUIZ_QUESTIONS.length;
    const pct = Math.round((score / total) * 100);

    quizActiveView.hidden = true;
    quizResultView.hidden = false;

    document.getElementById("quizFinalPercent").textContent = `${pct}%`;
    document.getElementById("quizFinalScoreText").textContent = `${score} / ${total} Correct`;

    let heading = "Keep Practicing!";
    let msg = "Review the IPv4, IPv6, and Subnetting modules and try the quiz again to boost your score.";
    if (pct >= 85) {
      heading = "Outstanding Mastery!";
      msg = "Excellent command of IP addressing, subnetting, and IPv4/IPv6 concepts!";
    } else if (pct >= 65) {
      heading = "Good Job!";
      msg = "Solid Diploma Computer Networks foundation. A quick review of missed questions will make it 100%.";
    }
    document.getElementById("quizResultHeading").textContent = heading;
    document.getElementById("quizResultMessage").textContent = msg;

    // Topic-wise breakdown
    const topicMap = {};
    QUIZ_QUESTIONS.forEach((q, idx) => {
      if (!topicMap[q.topic]) topicMap[q.topic] = { total: 0, correct: 0 };
      topicMap[q.topic].total++;
      if (userAnswers[idx] === q.correct) topicMap[q.topic].correct++;
    });

    document.getElementById("quizTopicBreakdown").innerHTML = Object.entries(topicMap)
      .map(
        ([topic, stats]) => `
        <div class="topic-stat-card">
          <span class="result-label">${escapeHtml(topic)}</span>
          <strong class="result-value">${stats.correct} / ${stats.total} Correct</strong>
        </div>`
      )
      .join("");
  }

  quizOptionsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".quiz-option");
    if (!btn || userAnswers[quizIndex] !== null) return;
    userAnswers[quizIndex] = Number(btn.dataset.opt);
    renderQuizQuestion();
  });

  quizPrevBtn.addEventListener("click", () => {
    if (quizIndex > 0) {
      quizIndex--;
      renderQuizQuestion();
    }
  });

  quizNextBtn.addEventListener("click", () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      quizIndex++;
      renderQuizQuestion();
    } else {
      showQuizResults();
    }
  });

  quizDotsEl.addEventListener("click", (e) => {
    const dot = e.target.closest(".quiz-dot");
    if (!dot) return;
    quizIndex = Number(dot.dataset.q);
    renderQuizQuestion();
  });

  quizRestartBtn.addEventListener("click", () => {
    quizIndex = 0;
    userAnswers = Array(QUIZ_QUESTIONS.length).fill(null);
    renderQuizQuestion();
  });

  quizReviewBtn.addEventListener("click", () => {
    quizIndex = 0;
    renderQuizQuestion();
  });

  renderQuizQuestion();

  /* ------------------------------------------------------------------------
     7. STUDY MATERIALS TABS & FAQ ACCORDION
     ------------------------------------------------------------------------ */
  const studyTabs = Array.from(document.querySelectorAll(".study-tab"));
  const studyPanels = Array.from(document.querySelectorAll(".study-panel"));

  studyTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = `tab-${tab.dataset.tab}`;
      studyTabs.forEach((t) => t.classList.toggle("active", t === tab));
      studyPanels.forEach((panel) => panel.classList.toggle("active", panel.id === targetId));
    });
  });

  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const willOpen = !item.classList.contains("open");
      item.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });

  /* ------------------------------------------------------------------------
     Utility
     ------------------------------------------------------------------------ */
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Expose pure calculation helpers safely for automated verification if running in test harness
  window.IPVERSE_CORE = {
    calculateSubnet,
    analyzeIpAddress,
    QUIZ_QUESTIONS
  };
})();
