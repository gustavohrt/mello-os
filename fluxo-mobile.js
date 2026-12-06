(function () {
  "use strict";
  const { U, Store } = window.Mello;

  function enhanceOrderDetails() {
    const modal = document.querySelector("#modalRoot .modal");
    const actions = modal?.querySelector("[data-new-budget]")?.closest(".actions");
    if (!actions || actions.querySelector("[data-os-back]")) return;
    actions.classList.add("order-detail-actions");
    const back = document.createElement("button");
    back.type = "button";
    back.className = "btn return-to-list os-detail-back";
    back.dataset.osBack = "";
    back.textContent = "← Voltar para Ordens";
    actions.prepend(back);
    const budget = actions.querySelector("[data-new-budget]");
    if (budget) {
      budget.hidden = true;
      budget.setAttribute("aria-hidden", "true");
    }
    const orderId = actions.querySelector("[data-edit-order]")?.dataset.editOrder;
    const order = orderId && Store.get("orders", orderId);
    const summary = actions.parentElement?.querySelector(".card.span-7");
    if (order && summary && !summary.querySelector("[data-equipment-extra]")) {
      const extra = document.createElement("div");
      extra.dataset.equipmentExtra = "";
      extra.className = "equipment-extra";
      extra.innerHTML = `<p><b>Quantidade de páginas:</b> ${U.esc(order.pageCount || "Não informado")}</p>`;
      summary.insertBefore(extra, summary.querySelector("h3"));
    }
    if (summary) {
      [...summary.querySelectorAll("h3")].forEach(heading => {
        const label = heading.textContent.trim();
        if (label === "Serviços desta ordem" || label === "Financeiro") {
          heading.nextElementSibling?.remove();
          heading.remove();
        }
        if (label === "Orçamentos") {
          let next = heading.nextElementSibling;
          while (next && next.tagName !== "H3") {
            const remove = next;
            next = next.nextElementSibling;
            remove.remove();
          }
          heading.remove();
        }
      });
    }
  }

  function enhanceOrderRows() {
    document.querySelectorAll("tr").forEach(row => {
      const open = row.querySelector("[data-order-view]");
      const cell = open?.closest("td");
      if (!open || !cell) return;
      cell.querySelector("[data-row-budget]")?.remove();
    });
  }

  function enhanceBudgets() {
    document.querySelectorAll("[data-budget-edit]").forEach(button => {
      if (button.dataset.openEnhanced === "true") return;
      button.dataset.openEnhanced = "true";
      button.textContent = "Abrir";
      button.setAttribute("aria-label", "Abrir orçamento");
    });
  }

  function syncBottomNavigation() {
    const current = location.hash.replace("#", "") || "dashboard";
    document.querySelectorAll(".mobile-bottom-nav [data-route]").forEach(button => {
      button.classList.toggle("active", button.dataset.route === current);
      if (button.dataset.route === current) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }

  function updateActiveEquipmentMetric() {
    const card = [...document.querySelectorAll(".metrics .metric")].find(item => item.querySelector(".metric-label, small")?.textContent.trim() === "Equipamentos");
    if (!card) return;
    const activeTotal = Store.all("orders").filter(order => order.status !== "Entregue").length;
    const value = card.querySelector("strong");
    const caption = card.querySelector("em");
    if (value && value.textContent !== String(activeTotal)) value.textContent = activeTotal;
    if (caption && caption.textContent !== "Em atendimento") caption.textContent = "Em atendimento";
  }

  function styleDashboardMetrics() {
    const tones = {
      "Equipamentos": "neutral",
      "Em análise": "analysis",
      "Aguardando aprovação": "approval-wait",
      "Aguardando peça": "part-wait",
      "Em manutenção": "maintenance",
      "Prontas": "ready",
      "Entregues": "delivered"
    };
    document.querySelectorAll(".metrics .metric").forEach(card => {
      const label = card.querySelector(".metric-label, small")?.textContent.trim();
      if (label && tones[label]) card.dataset.metricTone = tones[label];
    });
  }

  function enhance() {
    enhanceOrderDetails();
    enhanceOrderRows();
    enhanceBudgets();
    updateActiveEquipmentMetric();
    styleDashboardMetrics();
    syncBottomNavigation();
  }

  document.addEventListener("click", event => {
    const back = event.target.closest("[data-os-back]");
    if (back) {
      document.getElementById("modalRoot").innerHTML = "";
      window.Mello.App.route("ordens");
      return;
    }
    if (event.target.closest(".mobile-bottom-nav [data-route]")) setTimeout(syncBottomNavigation, 0);
  });

  new MutationObserver(enhance).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", syncBottomNavigation);
  const renderDashboardOnBack = () => {
    document.getElementById("modalRoot").innerHTML = "";
    window.Mello.App.state.route = "dashboard";
    window.Mello.App.state.query = "";
    window.Mello.App.state.status = "";
    history.replaceState({ route: "dashboard" }, "", "#dashboard");
    window.Mello.App.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  history.replaceState({ route: window.Mello.App.state.route }, "", location.hash || "#dashboard");
  window.addEventListener("popstate", renderDashboardOnBack);
  const updateBrasiliaClock = () => {
    const now = new Date(), time = document.getElementById("clockTime"), date = document.getElementById("clockDate");
    if (time) time.textContent = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    if (date) date.textContent = now.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short", timeZone: "America/Sao_Paulo" });
  };
  updateBrasiliaClock();
  setInterval(updateBrasiliaClock, 500);
  enhance();
})();
