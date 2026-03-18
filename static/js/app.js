document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-dismiss-flash]").forEach((button) => {
        button.addEventListener("click", () => {
            const flash = button.closest("[data-flash]");
            if (flash) flash.remove();
        });
    });

    document.querySelectorAll("[data-refresh-page]").forEach((button) => {
        button.addEventListener("click", () => window.location.reload());
    });

    document.querySelectorAll("[data-table-filter]").forEach((input) => {
        const table = document.getElementById(input.getAttribute("data-table-filter"));
        if (!table) return;
        const rows = Array.from(table.querySelectorAll("tbody tr"));
        input.addEventListener("input", () => {
            const term = input.value.trim().toLowerCase();
            rows.forEach((row) => {
                row.style.display = !term || row.textContent.toLowerCase().includes(term) ? "" : "none";
            });
        });
    });

    document.querySelectorAll("[data-dependent-source]").forEach((input) => {
        const source = input.getAttribute("data-dependent-source");
        const targetId = input.getAttribute("data-dependent-target");
        const target = targetId ? document.getElementById(targetId) : null;
        if (!source || !target) return;

        const defaultOptions = JSON.parse(target.getAttribute("data-default-options") || "[]");
        const responseKey = target.getAttribute("data-response-key");

        const renderOptions = (items, selectedValue) => {
            target.innerHTML = "";
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = targetId === "month" ? "Select Month" : "Select Quarter";
            target.appendChild(placeholder);
            items.forEach((value) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = value;
                if (value === selectedValue) option.selected = true;
                target.appendChild(option);
            });
        };

        const loadOptions = async () => {
            const gstNo = input.value.trim();
            const selectedValue = target.value;
            if (!gstNo) {
                renderOptions(defaultOptions, selectedValue);
                return;
            }
            try {
                const response = await fetch(`${source}?gst_no=${encodeURIComponent(gstNo)}`);
                const payload = response.ok ? await response.json() : {};
                const items = Array.isArray(payload[responseKey]) && payload[responseKey].length ? payload[responseKey] : defaultOptions;
                renderOptions(items, selectedValue);
            } catch (_error) {
                renderOptions(defaultOptions, selectedValue);
            }
        };

        input.addEventListener("blur", loadOptions);
        input.addEventListener("change", loadOptions);
    });
});
