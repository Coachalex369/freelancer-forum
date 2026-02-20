/**
 * @typedef Freelancer
 * @property {string} name
 * @property {string} occupation
 * @property {number} rate
 */
const NAMES = ["Alice", "Bob", "Carol", "Dave", "Eve"];
const OCCUPATIONS = ["Writer", "Teacher", "Programmer", "Designer", "Engineer"];
const PRICE_RANGE = { min: 20, max: 200 };
const NUM_FREELANCERS = 100;

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeFreelancer() {
  return {
    name: randomFrom(NAMES),
    occupation: randomFrom(OCCUPATIONS),
    rate: randomInt(PRICE_RANGE.min, PRICE_RANGE.max),
  };
}

function getAverageRate(freelancers) {
  let total = 0;
  for (let i = 0; i < freelancers.length; i++) {
    total += freelancers[i].rate;
  }
  return freelancers.length ? total / freelancers.length : 0;
}

const state = {
  freelancers: Array.from({ length: NUM_FREELANCERS }, makeFreelancer),
  avgRate: 0,

  // === ADDED WITH HELP ===
  sort: { key: "name", dir: "asc" },
  filterOccupation: "All",
};

state.avgRate = getAverageRate(state.freelancers);

// === ADDED WITH HELP ===
// function to filter + sort freelancers
function getVisibleFreelancers() {
  let list = state.freelancers;

  if (state.filterOccupation !== "All") {
    list = list.filter((f) => f.occupation === state.filterOccupation);
  }

  const sorted = [...list];
  const { key, dir } = state.sort;

  sorted.sort((a, b) => {
    let A = a[key];
    let B = b[key];

    if (typeof A === "string") A = A.toLowerCase();
    if (typeof B === "string") B = B.toLowerCase();

    if (A < B) return dir === "asc" ? -1 : 1;
    if (A > B) return dir === "asc" ? 1 : -1;
    return 0;
  });

  return sorted;
}

function FreelancerRow(freelancer) {
  const tr = document.createElement("tr");

  const tdName = document.createElement("td");
  tdName.textContent = freelancer.name;

  const tdOcc = document.createElement("td");
  tdOcc.textContent = freelancer.occupation;

  const tdRate = document.createElement("td");
  tdRate.textContent = `$${freelancer.rate}/hr`;

  tr.append(tdName, tdOcc, tdRate);
  return tr;
}

function FreelancerRows(freelancers) {
  const tbody = document.createElement("tbody");
  tbody.id = "FreelancerRows";

  for (let i = 0; i < freelancers.length; i++) {
    tbody.appendChild(FreelancerRow(freelancers[i]));
  }

  return tbody;
}

function AverageRate(avgRate) {
  const p = document.createElement("p");
  p.textContent = `The average hourly rate is $${avgRate.toFixed(2)}`;
  return p;
}

// === ADDED WITH HELP ===
// dropdown filter component + visible count
function OccupationFilter(visibleCount) {
  const wrapper = document.createElement("div");

  const select = document.createElement("select");
  const options = ["All", ...OCCUPATIONS];

  for (let i = 0; i < options.length; i++) {
    const option = document.createElement("option");
    option.value = options[i];
    option.textContent = options[i];

    if (options[i] === state.filterOccupation) option.selected = true;
    select.appendChild(option);
  }

  select.addEventListener("change", (e) => {
    state.filterOccupation = e.target.value;
    render();
  });

  const count = document.createElement("span");
  count.textContent = `Showing: ${visibleCount}`;
  count.style.marginLeft = "12px";
  count.style.fontWeight = "bold";

  wrapper.append(select, count);
  return wrapper;
}

function render() {
  const visible = getVisibleFreelancers();
  state.avgRate = getAverageRate(visible);

  const app = document.querySelector("#app");
  const nameArrow =
    state.sort.key === "name" ? (state.sort.dir === "asc" ? " ▲" : " ▼") : "";
  const rateArrow =
    state.sort.key === "rate" ? (state.sort.dir === "asc" ? " ▲" : " ▼") : "";

  app.innerHTML = `
    <h1>Freelancer Forum</h1>
    <div id="controls-mount"></div>
    <div id="avg-mount"></div>

    <table>
      <thead>
        <tr>
          <th><button data-sort="name">Name${nameArrow}</button></th>
          <th>Occupation</th>
          <th><button data-sort="rate">Rate${rateArrow}</button></th>
        </tr>
      </thead>
      <tbody id="rows-mount"></tbody>
    </table>
  `;

  // ✅ FIX: pass visible.length so it isn't undefined
  app
    .querySelector("#controls-mount")
    .replaceWith(OccupationFilter(visible.length));

  app.querySelector("#avg-mount").replaceWith(AverageRate(state.avgRate));
  app.querySelector("#rows-mount").replaceWith(FreelancerRows(visible));

  const buttons = app.querySelectorAll("button[data-sort]");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", () => {
      const key = buttons[i].dataset.sort;

      if (state.sort.key === key) {
        state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
      } else {
        state.sort.key = key;
        state.sort.dir = "asc";
      }

      render();
    });
  }
}

render();