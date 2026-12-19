
/* ===============================
   CONNEXION SUPABASE - VILLALINK
================================ */

const SUPABASE_URL = "https://mthbmcmerimwnauebggr.supabase.co";
const SUPABASE_PUBLIC_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im10aGJtY21lcmltd25hdWViZ2dyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE0OTY4NjYsImV4cCI6MjEwNzA3Mjg2Nn0.DYlss_IXUkWte1pB1cwfk7dDLmnfzE6MukHiScQy-nQ";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLIC_KEY
);
window.supabaseClient = supabaseClient;
console.log("Supabase disponible :", !!supabaseClient);
// =====================================================
// VILLALINK - SCRIPT PRINCIPAL
// =====================================================

// ===============================
// VILLAS PAR DÉFAUT
// ===============================

const DEFAULT_VILLAS = [
  {
    id: 1,
    title: "Villa Baobab",
    location: "Saly",
    price: 75000,
    rooms: 4,
    phone: "221770000000",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85",
    description: "Une belle villa moderne avec piscine et espace extérieur, idéale pour les familles et les séjours entre amis.",
    amenities: ["Piscine", "Climatisation", "Wi-Fi"]
  },
  {
    id: 2,
    title: "Villa Océan",
    location: "Mbour",
    price: 60000,
    rooms: 3,
    phone: "221770000000",
    image: "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1100&q=85",
    description: "Une villa confortable avec une grande terrasse, parfaite pour profiter de l'ambiance de la Petite-Côte.",
    amenities: ["Terrasse", "Climatisation", "Parking"]
  },
  {
    id: 3,
    title: "Villa Soleil",
    location: "Saly",
    price: 95000,
    rooms: 5,
    phone: "221770000000",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85",
    description: "Grande villa avec piscine et plusieurs chambres, adaptée aux groupes et aux familles nombreuses.",
    amenities: ["Piscine", "5 chambres", "Jardin"]
  },
  {
    id: 4,
    title: "Villa Teranga",
    location: "Mbour",
    price: 85000,
    rooms: 4,
    phone: "221770000000",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85",
    description: "Une villa élégante et chaleureuse pour profiter d'un séjour confortable sur la Petite-Côte.",
    amenities: ["Piscine", "Wi-Fi", "Cuisine équipée"]
  },
  {
    id: 5,
    title: "Villa Almadies",
    location: "Dakar",
    price: 120000,
    rooms: 4,
    phone: "221770000000",
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=85",
    description: "Une adresse moderne à Dakar, pensée pour les séjours en famille ou entre amis.",
    amenities: ["Climatisation", "Wi-Fi", "Parking"]
  },
  {
    id: 6,
    title: "Villa Cocotier",
    location: "Saly",
    price: 55000,
    rooms: 3,
    phone: "221770000000",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1100&q=85",
    description: "Une villa conviviale avec espace extérieur, idéale pour un séjour agréable à prix accessible.",
    amenities: ["Jardin", "Terrasse", "Parking"]
  }
];

// ===============================
// OUTILS
// ===============================

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char];
  });
}

function price(value) {
  return new Intl.NumberFormat("fr-FR").format(Number(value || 0)) + " FCFA / nuit";
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem("villalink_session") || "null");
  } catch {
    return null;
  }
}

function getAccounts() {
  try {
    const accounts = JSON.parse(
      localStorage.getItem("villalink_accounts") || "[]"
    );
    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(
    "villalink_accounts",
    JSON.stringify(accounts)
  );
}

function getCustom() {
  try {
    const villas = JSON.parse(
      localStorage.getItem("villalink_villas") || "[]"
    );
    return Array.isArray(villas) ? villas : [];
  } catch {
    return [];
  }
}

function saveCustom(villas) {
  localStorage.setItem(
    "villalink_villas",
    JSON.stringify(villas)
  );
}


let publishedSupabaseVillas = [];

async function loadPublishedVillas() {
  const client = window.supabaseClient;

  if (!client) {
    console.error("Connexion à Supabase indisponible.");
    return;
  }

  const { data, error } = await client
    .from("villas")
    .select("id, owner_id, title, location, price, rooms, phone, description, photos, videos, status")
    .eq("status", "validee");

  if (error) {
    console.error("Impossible de charger les villas :", error);
    return;
  }

  publishedSupabaseVillas = (data || []).map(row => ({
    id: row.id,
    owner_id: row.owner_id,
    title: row.title,
    location: row.location,
    price: Number(row.price),
    rooms: row.rooms,
    phone: row.phone || "",
    description: row.description || "",
    images: Array.isArray(row.photos) ? row.photos : [],
    image: row.photos?.[0] || "",
    videos: Array.isArray(row.videos) ? row.videos : [],
    amenities: [],
    status: row.status
  }));

  render();
}

function allVillas() {
  return [
    ...DEFAULT_VILLAS,
    ...getCustom().filter(
      villa =>
        villa.status !== "attente" &&
        villa.status !== "refuse" &&
        villa.status !== "refusee"
    ),
    ...publishedSupabaseVillas
  ];
}


// ===============================
// ÉLÉMENTS
// ===============================

const grid = document.getElementById("villaGrid");
const message = document.getElementById("resultMessage");
const villaModal = document.getElementById("villaModal");
const ownerModal = document.getElementById("ownerModal");
const modalContent = document.getElementById("modalContent");

const dashboard = document.getElementById("dashboard");
const dashboardName = document.getElementById("dashboardName");
const dashboardRole = document.getElementById("dashboardRole");

const adminPanel = document.getElementById("adminPanel");
const adminGrid = document.getElementById("adminGrid");
const adminStats = document.getElementById("adminStats");

const favoritesPanel = document.getElementById("favoritesPanel");
const favoritesGrid = document.getElementById("favoritesGrid");

const myVillasPanel = document.getElementById("myVillasPanel");
const myVillasGrid = document.getElementById("myVillasGrid");

// ===============================
// FAVORIS
// ===============================

function getFavorites() {
  const session = getSession();

  if (!session?.email) return [];

  try {
    const data = JSON.parse(
      localStorage.getItem("villalink_favorites") || "{}"
    );

    return Array.isArray(data[session.email])
      ? data[session.email].map(Number)
      : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids) {
  const session = getSession();

  if (!session?.email) return;

  let data = {};

  try {
    data = JSON.parse(
      localStorage.getItem("villalink_favorites") || "{}"
    );
  } catch {}

  data[session.email] = ids.map(Number);

  localStorage.setItem(
    "villalink_favorites",
    JSON.stringify(data)
  );
}

function toggleFavorite(id) {
  if (!getSession()) {
    alert("Connectez-vous pour utiliser les favoris.");
    return;
  }

  const ids = getFavorites();
  const numberId = Number(id);

  if (ids.includes(numberId)) {
    saveFavorites(ids.filter(x => x !== numberId));
  } else {
    saveFavorites([...ids, numberId]);
  }

  render();
}

// ===============================
// AFFICHAGE DES VILLAS
// ===============================

function render(list = allVillas()) {
  if (!grid) return;

  grid.innerHTML = "";

  if (message) {
    message.textContent =
      `${list.length} villa${list.length > 1 ? "s" : ""} disponible${list.length > 1 ? "s" : ""}.`;
  }

  if (!list.length) {
    grid.innerHTML = `
      <div class="empty">
        <h3>Aucune villa trouvée</h3>
        <p>Essayez une autre recherche.</p>
      </div>
    `;
    return;
  }

  const favorites = getFavorites();

  list.forEach(villa => {
    const image =
      villa.images?.[0] ||
      villa.image ||
      DEFAULT_VILLAS[0].image;

    const article = document.createElement("article");
    article.className = "card";

    article.innerHTML = `
      <div
        class="card-img"
        style="background-image:url('${safe(image)}')"
      >
        <span class="badge">✓ Disponible</span>
        <span class="city-badge">${safe(villa.location)}</span>

        <button
          type="button"
          class="favorite-btn ${favorites.includes(Number(villa.id)) ? "active" : ""}"
          data-favorite="${villa.id}"
        >♥</button>
      </div>

      <div class="card-body">
        <h3>${safe(villa.title)}</h3>

        <p class="meta">
          📍 ${safe(villa.location)}
          ·
          🛏 ${safe(villa.rooms)} chambres
        </p>

        <div class="amenities">
          ${(villa.amenities || [])
            .slice(0, 3)
            .map(a => `<span>${safe(a)}</span>`)
            .join("")}
        </div>

        <span class="price">
          ${price(villa.price)}
        </span>

        <div class="card-bottom">
          <button
            type="button"
            class="btn outline"
            data-view="${villa.id}"
          >
            Voir détails
          </button>

         
         
${
  villa.phone
    ? `
      <button
        type="button"
        class="btn primary"
        data-view="${villa.id}"
      >
        Réserver cette villa
      </button>
    `
    : `
      <p style="margin:0;padding:12px;border-radius:12px;background:#fff3cd;color:#856404">
        ⚠️ Aucun numéro de téléphone renseigné.
      </p>
    `
}


        </div>
      </div>
    `;

    grid.appendChild(article);
  });

  grid.querySelectorAll("[data-view]").forEach(button => {
    button.onclick = () => {
      
openVilla(button.dataset.view);

    };
  });

  grid.querySelectorAll("[data-favorite]").forEach(button => {
    button.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      toggleFavorite(Number(button.dataset.favorite));
    };
  });
}

// ===============================
// DÉTAIL VILLA
// ===============================


// ===============================
// AVIS ET NOTES DES VILLAS
// ===============================

async function loadVillaReviews(villaId) {
  const client = window.supabaseClient;
  const section = document.getElementById("villaReviewsSection");
  const session = getSession();

  if (!client || !section) return;
   const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

if (!uuidPattern.test(String(villaId))) {
  section.innerHTML = `
    <h3>⭐ Avis et notes des voyageurs</h3>
    <p>Les avis seront disponibles pour cette villa lorsqu'elle sera enregistrée dans notre base de données.</p>
  `;
  return;
}

  section.innerHTML = "<p>Chargement des avis...</p>";

  try {
    // Récupérer les avis de cette villa
    const { data: reviews, error } = await client
      .from("villa_reviews")
      .select("booking_id, rating, comment, created_at")
      .eq("villa_id", villaId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const allReviews = reviews || [];

    // Calculer la moyenne
    const average = allReviews.length
      ? (
          allReviews.reduce((sum, review) => sum + review.rating, 0) /
          allReviews.length
        ).toFixed(1)
      : "0.0";

    const stars = rating =>
      "★".repeat(rating) + "☆".repeat(5 - rating);

    // Vérifier si le locataire possède un séjour terminé
    let availableBooking = null;

    if (session?.role === "locataire" && session.id) {
      const { data: bookings, error: bookingError } = await client
        .from("bookings")
        .select("id")
        .eq("villa_id", villaId)
        .eq("tenant_id", session.id)
        .eq("status", "completed");

      if (bookingError) throw bookingError;

      availableBooking = (bookings || []).find(
        booking =>
          !allReviews.some(
            review => review.booking_id === booking.id
          )
      ) || null;
    }

    section.innerHTML = `
      <h3>⭐ Avis et notes des voyageurs</h3>

      <div style="margin:12px 0">
        <strong style="font-size:24px">
          ${average}/5
        </strong>

        <span style="color:#D4AF37;font-size:20px">
          ${stars(Math.round(Number(average)))}
        </span>

        <p style="color:var(--muted);font-size:13px">
          ${allReviews.length} avis
        </p>
      </div>

      <div id="villaReviewsList">
        ${
          allReviews.length
            ? allReviews.map(review => `
                <article style="padding:14px 0;border-top:1px solid var(--line)">
                  <div style="color:#D4AF37;font-size:19px">
                    ${stars(review.rating)}
                  </div>

                  <p style="margin:8px 0">
                    ${safe(review.comment)}
                  </p>

                  <small style="color:var(--muted)">
                    Voyageur · ${new Date(review.created_at).toLocaleDateString("fr-FR")}
                  </small>
                </article>
              `).join("")
            : "<p>Aucun avis pour le moment. Soyez le premier à partager votre expérience après votre séjour !</p>"
        }
      </div>

      ${
        availableBooking
          ? `
            <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--line)">
              <h4>Donnez votre avis</h4>

              <label for="villaReviewRating">Votre note</label>

              <select id="villaReviewRating" style="display:block;width:100%;padding:12px;margin:8px 0 14px">
                <option value="5">⭐⭐⭐⭐⭐ — Excellent</option>
                <option value="4">⭐⭐⭐⭐ — Très bien</option>
                <option value="3">⭐⭐⭐ — Bien</option>
                <option value="2">⭐⭐ — Moyen</option>
                <option value="1">⭐ — Décevant</option>
              </select>

              <label for="villaReviewComment">Votre commentaire</label>

              <textarea
                id="villaReviewComment"
                maxlength="1000"
                minlength="10"
                rows="4"
                placeholder="Racontez votre expérience (10 caractères minimum)..."
                style="display:block;width:100%;padding:12px;margin:8px 0 14px;box-sizing:border-box"
              ></textarea>

              <button type="button" id="submitVillaReview" class="btn primary">
                Publier mon avis
              </button>

              <p id="villaReviewMessage" role="status"></p>
            </div>
          `
          : session?.role === "locataire"
            ? "<p style='margin-top:16px;color:var(--muted)'>Vous pourrez laisser un avis après un séjour terminé.</p>"
            : "<p style='margin-top:16px;color:var(--muted)'>Connectez-vous en tant que locataire pour laisser un avis après votre séjour.</p>"
      }
    `;

    // Enregistrer un nouvel avis
    const submitButton = section.querySelector("#submitVillaReview");

    if (submitButton && availableBooking) {
      submitButton.addEventListener("click", async () => {
        const rating = Number(
          section.querySelector("#villaReviewRating").value
        );

        const comment = section
          .querySelector("#villaReviewComment")
          .value.trim();

        const message = section.querySelector("#villaReviewMessage");

        if (comment.length < 10 || comment.length > 1000) {
          message.textContent =
            "Votre commentaire doit contenir entre 10 et 1000 caractères.";
          return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Publication...";

        try {
          const { error: insertError } = await client
            .from("villa_reviews")
            .insert({
              villa_id: villaId,
              booking_id: availableBooking.id,
              tenant_id: session.id,
              rating,
              comment
            });

          if (insertError) throw insertError;

          await loadVillaReviews(villaId);

        } catch (error) {
          console.error("Erreur publication avis :", error);
          message.textContent =
            error.message || "Impossible de publier votre avis.";
          submitButton.disabled = false;
          submitButton.textContent = "Publier mon avis";
        }
      });
    }

  } catch (error) {
    console.error("Erreur chargement avis :", error);
    section.innerHTML = `
      <h3>⭐ Avis et notes des voyageurs</h3>
      <p>Impossible de charger les avis : ${safe(error.message || "Erreur inconnue")}</p>
    `;
  }
}

function openVilla(id) {
  const session = getSession();

  
const villasDisponibles =
  session?.role === "admin"
    ? [
        ...DEFAULT_VILLAS,
        ...getCustom(),
        ...adminSupabaseVillas
      ]
    : allVillas();


    const villa = villasDisponibles.find(
    item => String(item.id) === String(id)
  );
  if (!villa || !modalContent || !villaModal) return;

  if (!villa || !modalContent || !villaModal) return;

  const images =
    Array.isArray(villa.images) && villa.images.length
      ? villa.images
      : [villa.image];
  
  const videos =
  Array.isArray(villa.videos)
    ? villa.videos
    : [];

  modalContent.innerHTML = `
    <div class="villa-gallery">

      <div
        class="gallery-main"
        id="galleryMain"
        style="background-image:url('${safe(images[0])}')"
      >
        <button
          type="button"
          class="gallery-arrow gallery-prev"
        >‹</button>

        <button
          type="button"
          class="gallery-arrow gallery-next"
        >›</button>

        <span
          class="gallery-counter"
          id="galleryCounter"
        >
          1 / ${images.length}
        </span>
      </div>

      <div class="gallery-thumbs">
        ${images.map((image, index) => `
          <button
            type="button"
            class="gallery-thumb ${index === 0 ? "active" : ""}"
            data-gallery-index="${index}"
          >
            <img
              src="${safe(image)}"
              alt="Photo ${index + 1}"
            >
          </button>
             `).join("")}
      </div>

    </div>

    ${
      videos.length
        ? `
          <div style="margin-top:20px">
            <h3>🎥 Vidéo de la villa</h3>

            <div style="display:grid;gap:14px;margin-top:12px">
              ${videos.map(video => `
                <video
                  src="${safe(video)}"
                  controls
                  playsinline
                  style="width:100%;border-radius:14px;max-height:420px"
                ></video>
              `).join("")}
            </div>
          </div>
        `
        : ""
    }

    <div class="eyebrow">
      ${safe(villa.location)}
      ·
      ${safe(villa.rooms)} chambres
    </div>

    <h2>${safe(villa.title)}</h2>

    <p class="modal-price">
      ${price(villa.price)}
    </p>

    <div class="modal-amenities">
      ${(villa.amenities || [])
        .map(a => `<span>✓ ${safe(a)}</span>`)
        .join("")}
    </div>

   <p style="margin-top:16px">
  ${safe(villa.description)}
</p>

<div
  style="
    margin-top:20px;
    padding:16px;
    border:1px solid var(--line);
    border-radius:14px;
    background:#f8faf9;
  "
>
  <strong>👤 Propriétaire</strong>

  <p style="margin:6px 0 0">
    ${safe(villa.ownerName || "Propriétaire")}
  </p>

  ${
    villa.ownerEmail
      ? `
        <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">
          ✉️ ${safe(villa.ownerEmail)}
        </p>
      `
      : ""
  }
</div>

<!-- AVIS ET NOTES DE LA VILLA -->
<div
  id="villaReviewsSection"
  style="margin-top:24px;padding:18px;border:1px solid var(--line);border-radius:14px;"
>
  <h3>⭐ Avis et notes des voyageurs</h3>
  <p>Chargement des avis...</p>
</div>

<button
  type="button"
  id="openBookingForm"
  class="btn btn-primary"
  style="display:inline-block;margin-top:16px"
>
  Réserver cette villa
</button>


  `;
   loadVillaReviews(villa.id);

const bookingButton = modalContent.querySelector("#openBookingForm");

if (bookingButton) {
  bookingButton.addEventListener("click", () => {
    let bookingBox = modalContent.querySelector("#bookingForm");

    if (bookingBox) {
      bookingBox.hidden = !bookingBox.hidden;
      return;
    }

    bookingBox = document.createElement("div");
    bookingBox.id = "bookingForm";
    bookingBox.style.cssText =
      "margin-top:20px;padding:18px;border:1px solid var(--line);border-radius:14px";

    bookingBox.innerHTML = `
      <h3>Réserver cette villa</h3>

      <label for="bookingStart">Date d'arrivée</label>
      <input id="bookingStart" type="date" required
        style="display:block;width:100%;margin:8px 0 16px;padding:12px">

      <label for="bookingEnd">Date de départ</label>
      <input id="bookingEnd" type="date" required
        style="display:block;width:100%;margin:8px 0 16px;padding:12px">

      <p id="bookingNights">Choisissez vos dates.</p>
      <p id="bookingTotal" class="modal-price"></p>

      <button type="button" id="confirmBooking" class="btn primary">
        Confirmer la réservation
      </button>

      <p id="bookingMessage" role="status"></p>
    `;

    modalContent.appendChild(bookingBox);

    const start = bookingBox.querySelector("#bookingStart");
    const end = bookingBox.querySelector("#bookingEnd");
    const nightsText = bookingBox.querySelector("#bookingNights");
    const totalText = bookingBox.querySelector("#bookingTotal");
    const confirmButton = bookingBox.querySelector("#confirmBooking");
    const message = bookingBox.querySelector("#bookingMessage");

    const today = new Date();
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");

    start.min = todayString;
    end.min = todayString;

    function calculateBooking() {
      end.min = start.value || todayString;

      if (!start.value || !end.value) {
        nightsText.textContent = "Choisissez les dates d'arrivée et de départ.";
        totalText.textContent = "";
        return null;
      }

      const startDate = new Date(start.value + "T00:00:00");
      const endDate = new Date(end.value + "T00:00:00");
      const nights = Math.round((endDate - startDate) / 86400000);
      const nightlyPrice = Number(villa.price);

      if (
        nights <= 0 ||
        start.value < todayString ||
        !Number.isFinite(nightlyPrice) ||
        nightlyPrice <= 0
      ) {
        nightsText.textContent =
          "Vérifiez les dates et le prix de cette villa.";
        totalText.textContent = "";
        return null;
      }

      const total = nights * nightlyPrice;

      nightsText.textContent =
        `${nights} nuit${nights > 1 ? "s" : ""}`;

      totalText.textContent =
        `Total estimé : ${total.toLocaleString("fr-FR")} FCFA`;

      return { nights, nightlyPrice, total };
    }

    start.addEventListener("change", calculateBooking);
    end.addEventListener("change", calculateBooking);

    confirmButton.addEventListener("click", async () => {
      message.textContent = "";

      const session = getSession();
      const booking = calculateBooking();

      if (!session?.id) {
        message.textContent =
          "Connectez-vous à votre compte pour réserver.";
        return;
      }

      if (!booking) {
        message.textContent =
          "Choisissez des dates d'arrivée et de départ valides.";
        return;
      }

      // Les villas prédéfinies ont des IDs numériques.
      // Une réservation exige un véritable UUID Supabase.
      const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (!uuidPattern.test(String(villa.id))) {
        message.textContent =
          "Cette villa prédéfinie n'est pas encore enregistrée dans Supabase. Choisissez une villa publiée depuis Supabase.";
        return;
      }

      confirmButton.disabled = true;
      confirmButton.textContent = "Enregistrement…";

      try {
        const client = window.supabaseClient;

        if (!client) {
          throw new Error("Connexion à Supabase indisponible.");
        }

        const {
          data: { user },
          error: userError
        } = await client.auth.getUser();

        if (userError) throw userError;

        if (!user || user.id !== session.id) {
          throw new Error(
            "Votre session a expiré. Reconnectez-vous puis réessayez."
          );
        }

        if (user.id === villa.owner_id) {
          throw new Error(
            "Vous ne pouvez pas réserver votre propre villa."
          );
        }

        // Recharger la villa depuis la base pour vérifier
        // son propriétaire, son statut et son prix actuel.
        const { data: villaDB, error: villaError } = await client
          .from("villas")
          .select("id, owner_id, price, status")
          .eq("id", villa.id)
          .eq("status", "validee")
          .maybeSingle();

        if (villaError) throw villaError;

        if (!villaDB) {
          throw new Error(
            "Cette villa n'est pas disponible à la réservation."
          );
        }

        if (Number(villaDB.price) !== booking.nightlyPrice) {
          throw new Error(
            "Le prix de cette villa a changé. Fermez les détails et rouvrez la villa avant de réserver."
          );
        }

        const { data: profile, error: profileError } = await client
          .from("profiles")
          .select("id, role")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (!profile || profile.role !== "locataire") {
          throw new Error(
            "La réservation est réservée aux comptes locataires. Vérifiez le rôle de votre compte."
          );
        }

        // Vérifier les chevauchements avec les réservations
        // en attente ou confirmées. RLS limite les résultats visibles ;
        // cette vérification côté navigateur ne remplace pas un contrôle serveur.
        const { data: existingBookings, error: availabilityError } =
          await client
            .from("bookings")
            .select("id")
            .eq("villa_id", villaDB.id)
            .in("status", ["pending", "confirmed"])
            .lt("start_date", end.value)
            .gt("end_date", start.value);

        if (availabilityError) throw availabilityError;

        if (existingBookings && existingBookings.length > 0) {
          throw new Error(
            "Ces dates semblent déjà réservées. Choisissez d'autres dates."
          );
        }
// Vérifier si la villa est bloquée pendant cette période
const { data: blockedPeriods, error: blockedError } = await client
  .from("villa_blocked_dates")
  .select("id")
  .eq("villa_id", villaDB.id)
  .lt("start_date", end.value)
  .gt("end_date", start.value);

if (blockedError) throw blockedError;

if (blockedPeriods && blockedPeriods.length > 0) {
  throw new Error(
    "Cette villa n'est pas disponible pendant les dates sélectionnées. Choisissez une autre période."
  );
}
        const { error: insertError } = await client
          .from("bookings")
          .insert({
            villa_id: villaDB.id,
            tenant_id: user.id,
            owner_id: villaDB.owner_id,
            start_date: start.value,
            end_date: end.value,
            nightly_price: villaDB.price,
            status: "pending"
          });

        if (insertError) throw insertError;

        message.textContent =
          "Demande de réservation enregistrée ! Elle est en attente de traitement.";

        confirmButton.textContent = "Réservation enregistrée";
      } catch (error) {
        console.error("Erreur de réservation :", error);

        message.textContent =
          "Impossible d'enregistrer la réservation : " +
          (error.message || "erreur inconnue");
      } finally {
        if (
          confirmButton.textContent !== "Réservation enregistrée"
        ) {
          confirmButton.disabled = false;
          confirmButton.textContent = "Confirmer la réservation";
        }
      }
    });

    bookingBox.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });
}



  let current = 0;

  const main = document.getElementById("galleryMain");
  const counter = document.getElementById("galleryCounter");

  function showImage(index) {
    current =
      (index + images.length) % images.length;

    main.style.backgroundImage =
      `url('${safe(images[current])}')`;

    counter.textContent =
      `${current + 1} / ${images.length}`;

    modalContent
      .querySelectorAll("[data-gallery-index]")
      .forEach(button => {
        button.classList.toggle(
          "active",
          Number(button.dataset.galleryIndex) === current
        );
      });
  }

  modalContent
    .querySelector(".gallery-prev")
    ?.addEventListener("click", () => {
      showImage(current - 1);
    });

  modalContent
    .querySelector(".gallery-next")
    ?.addEventListener("click", () => {
      showImage(current + 1);
    });

  modalContent
    .querySelectorAll("[data-gallery-index]")
    .forEach(button => {
      button.addEventListener("click", () => {
        showImage(Number(button.dataset.galleryIndex));
      });
    });

  villaModal.classList.remove("hidden");
}

// ===============================
// RECHERCHE
// ===============================

function applyFilters() {
  const location =
    document.getElementById("locationInput")?.value
      .trim()
      .toLowerCase() || "";

  const rooms =
    Number(
      document.getElementById("roomsInput")?.value || 0
    );

  const max =
    Number(
      document.getElementById("priceInput")?.value || 0
    );

  const result = allVillas().filter(villa => {
    const locationOK =
      !location ||
      String(villa.location)
        .toLowerCase()
        .includes(location);

    const roomsOK =
      !rooms || Number(villa.rooms) >= rooms;

    const priceOK =
      !max || Number(villa.price) <= max;

    return locationOK && roomsOK && priceOK;
  });

  render(result);
}

document
  .getElementById("searchForm")
  ?.addEventListener("submit", event => {
    event.preventDefault();
    saveSearch();
    applyFilters();

    document
      .getElementById("villas")
      ?.scrollIntoView({
        behavior: "smooth"
      });
  });

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".filter")
      .forEach(item =>
        item.classList.remove("active")
      );

    button.classList.add("active");

    const city = button.dataset.city;

    if (city) {
      render(
        allVillas().filter(
          villa => villa.location === city
        )
      );
    } else {
      render();
    }

    document
      .getElementById("villas")
      ?.scrollIntoView({
        behavior: "smooth"
      });
  });
});

document
  .getElementById("resetSearch")
  ?.addEventListener("click", () => {
    document.getElementById("searchForm")?.reset();

    document
      .querySelectorAll(".filter")
      .forEach(item =>
        item.classList.remove("active")
      );

    document
      .querySelector('.filter[data-city=""]')
      ?.classList.add("active");

    render();
  });

// ===============================
// MODALES
// ===============================

document
  .getElementById("openOwner")
  ?.addEventListener("click", () => {
    ownerModal?.classList.remove("hidden");
    
  });

document
  .querySelectorAll("[data-close]")
  .forEach(button => {
    button.addEventListener("click", () => {
      villaModal?.classList.add("hidden");
      ownerModal?.classList.add("hidden");
    });
  });

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.add("hidden");
    }
  });
});

// ===============================
// PHOTOS PROPRIÉTAIRE
// ===============================

const photoFiles =
  document.getElementById("photoFiles");

const photoPreview =
  document.getElementById("photoPreview");

const videoFiles =
  document.getElementById("videoFiles");

const videoPreview =
  document.getElementById("videoPreview");

let selectedPhotoData = "";
let selectedPhotoDataList = [];
let selectedVideoDataList = [];

function compressImage(
  file,
  maxWidth = 800,
  quality = 0.5
) {
  return new Promise(resolve => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const scale =
          Math.min(1, maxWidth / image.width);

        const canvas =
          document.createElement("canvas");

        canvas.width =
          Math.round(image.width * scale);

        canvas.height =
          Math.round(image.height * scale);

        const context =
          canvas.getContext("2d");

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(
          canvas.toDataURL(
            "image/jpeg",
            quality
          )
        );
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}


photoFiles?.addEventListener(
  "change",
  async () => {
    const files = [
      ...photoFiles.files
    ];

    if (!files.length) return;

    const remaining =
      10 - selectedPhotoDataList.length;

    if (remaining <= 0) {
      alert(
        "Vous pouvez ajouter jusqu'à 10 photos."
      );
      photoFiles.value = "";
      return;
    }

    if (files.length > remaining) {
      alert(
        `Vous pouvez encore ajouter ${remaining} photo(s) maximum.`
      );
    }

    for (
      const file of files.slice(0, remaining)
    ) {
      if (!file.type.startsWith("image/")) {
        alert("Veuillez sélectionner une image.");
        continue;
      }

      const data =
        await compressImage(file);

      selectedPhotoDataList.push(data);

      if (!selectedPhotoData) {
        selectedPhotoData = data;
      }

      const box =
        document.createElement("div");

      box.className = "photo-thumb";

      box.innerHTML = `
        <img
          src="${data}"
          alt="Photo de villa"
        >

        <button
          type="button"
          class="remove-photo"
          title="Supprimer cette photo"
        >
          🗑️
        </button>
      `;

      photoPreview?.appendChild(box);

      box
        .querySelector(".remove-photo")
        ?.addEventListener("click", () => {
          const index =
            [...photoPreview.children].indexOf(box);

          if (index !== -1) {
            selectedPhotoDataList.splice(index, 1);
          }

          selectedPhotoData =
            selectedPhotoDataList[0] || "";

          box.remove();

          updateOwnerPreview();
        });
    }

    photoFiles.value = "";
    updateOwnerPreview();
  }
);


// ===============================
// VIDÉOS PROPRIÉTAIRE
// ===============================

function getVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);

    video.preload = "metadata";

    video.onloadedmetadata = () => {
      const duration = video.duration;

      URL.revokeObjectURL(url);

      if (!Number.isFinite(duration)) {
        reject(new Error("Durée de vidéo impossible à vérifier."));
        return;
      }

      resolve(duration);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Impossible de lire cette vidéo."));
    };

    video.src = url;
  });
}

videoFiles?.addEventListener(
  "change",
  async () => {
    const files = [...videoFiles.files];

    if (!files.length) return;

    const remaining =
      5 - selectedVideoDataList.length;

    if (remaining <= 0) {
      alert("Vous pouvez ajouter jusqu'à 5 vidéos.");
      videoFiles.value = "";
      return;
    }

    if (files.length > remaining) {
      alert(`Vous pouvez encore ajouter ${remaining} vidéo(s) maximum.`);
    }

    for (const file of files.slice(0, remaining)) {
      if (!file.type.startsWith("video/")) {
        alert("Veuillez sélectionner un fichier vidéo.");
        continue;
      }

      try {
        const duration = await getVideoDuration(file);

        if (duration > 60) {
          alert("Chaque vidéo doit durer 1 minute maximum.");
          continue;
        }

        const reader = new FileReader();

        reader.onload = () => {
          const data = reader.result;

          selectedVideoDataList.push(data);

          const box = document.createElement("div");
          box.className = "photo-thumb";

          box.innerHTML = `
            <video
              src="${data}"
              controls
              playsinline
              style="width:100%;border-radius:12px;"
            ></video>

            <button
              type="button"
              class="remove-video"
              title="Supprimer cette vidéo"
            >
              🗑️
            </button>
          `;

          videoPreview?.appendChild(box);

          box
            .querySelector(".remove-video")
            ?.addEventListener("click", () => {
              const index =
                [...videoPreview.children].indexOf(box);

              if (index !== -1) {
                selectedVideoDataList.splice(index, 1);
              }

              box.remove();
            });
        };

        reader.onerror = () => {
          alert("Impossible de charger cette vidéo.");
        };

        reader.readAsDataURL(file);

      } catch (error) {
        alert(error.message || "Impossible de vérifier cette vidéo.");
      }
    }

    videoFiles.value = "";
  }
);


async function uploadVillaMedia(dataUrl, category, index) {
  const session = getSession();

  if (!session || !session.id) {
    throw new Error("Session utilisateur introuvable.");
  }

  if (!window.supabaseClient) {
    throw new Error("Supabase n'est pas disponible.");
  }

  const response = await fetch(dataUrl);
  const blob = await response.blob();

  const extension =
    category === "photos"
      ? "jpg"
      : (blob.type.split("/")[1] || "mp4")
          .split(";")[0];

  const filePath =
    `${session.id}/${Date.now()}-${category}-${index}.${extension}`;

  const { error } = await window.supabaseClient
    .storage
    .from("villa-media")
    .upload(filePath, blob, {
      contentType: blob.type || "application/octet-stream",
      upsert: false
    });

  if (error) {
    throw error;
  }

  const { data } = window.supabaseClient
    .storage
    .from("villa-media")
    .getPublicUrl(filePath);

  return data.publicUrl;
}


// ===============================
// FORMULAIRE PROPRIÉTAIRE
// ===============================

const ownerForm =
  document.getElementById("ownerForm");

const ownerPreview =
  document.getElementById("ownerPreview");

function updateOwnerPreview() {
  if (!ownerForm || !ownerPreview) return;

  const data =
    Object.fromEntries(
      new FormData(ownerForm).entries()
    );

  const amenities =
    [...ownerForm.querySelectorAll(
      'input[name="amenity"]:checked'
    )].map(input => input.value);

  const image =
    selectedPhotoData ||
    data.image ||
    DEFAULT_VILLAS[0].image;

  ownerPreview.innerHTML = `
    <div class="preview-card">

      <div
        class="preview-card-img"
        style="background-image:url('${safe(image)}')"
      ></div>

      <div class="preview-card-body">

        <div class="eyebrow">
          APERÇU
        </div>

        <h3>
          ${safe(data.title || "Nom de votre villa")}
        </h3>

        <p>
          📍 ${safe(data.location || "Votre localisation")}
          ·
          🛏 ${safe(data.rooms || "—")} chambres
        </p>

        <strong class="price">
          ${
            data.price
              ? price(data.price)
              : "Prix à renseigner"
          }
        </strong>

        <div class="amenities">
          ${amenities
            .map(a => `<span>${safe(a)}</span>`)
            .join("")}
        </div>

      </div>
    </div>
  `;
}

ownerForm?.addEventListener(
  "input",
  updateOwnerPreview
);

ownerForm?.addEventListener(
  "change",
  updateOwnerPreview
);


ownerForm?.addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    const data = Object.fromEntries(
      new FormData(event.target).entries()
    );

    const session = getSession();

    if (!session) {
      alert("Vous devez créer un compte ou vous connecter.");
      return;
    }

    const submitButton = event.target.querySelector(
      'button[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    try {
      const amenities = [
        ...event.target.querySelectorAll(
          'input[name="amenity"]:checked'
        )
      ].map(input => input.value);

      const images = [];

      if (selectedPhotoDataList.length) {
        for (let i = 0; i < selectedPhotoDataList.length; i++) {
          images.push(
            await uploadVillaMedia(
              selectedPhotoDataList[i],
              "photos",
              i
            )
          );
        }
      } else {
        images.push(
          data.image || DEFAULT_VILLAS[0].image
        );
      }

      const videos = [];

      for (let i = 0; i < selectedVideoDataList.length; i++) {
        videos.push(
          await uploadVillaMedia(
            selectedVideoDataList[i],
            "videos",
            i
          )
        );
      }

     
      const editingId = event.target.dataset.editingId;

      const villaData = {
        owner_id: session.id,
        title: data.title || "Nouvelle villa",
        location: data.location || "",
        price: Number(data.price || 0),
        rooms: Math.max(1, Number(data.rooms || 1)),
        phone: String(data.phone || "").replace(/\D/g, ""),
        photos: images,
        videos: videos,
        description: data.description || "",
        status: "attente"
      };

      let result;

      if (editingId) {
        const { data: updatedVilla, error } =
          await window.supabaseClient
            .from("villas")
            .update({
              title: villaData.title,
              location: villaData.location,
              price: villaData.price,
              rooms: villaData.rooms,
              phone: villaData.phone,
              photos: villaData.photos,
              videos: villaData.videos,
              description: villaData.description
            })
            .eq("id", editingId)
            .eq("owner_id", session.id)
            .eq("status", "attente")
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!updatedVilla) {
          throw new Error(
            "Villa introuvable ou modification non autorisée. Vérifie que l'annonce est en attente."
          );
        }

        result = updatedVilla;
      } else {
        const { data: newVilla, error } =
          await window.supabaseClient
            .from("villas")
            .insert(villaData)
            .select()
            .single();

        if (error) throw error;

        result = newVilla;
      }

      console.log("Villa enregistrée dans Supabase :", result);


      delete event.target.dataset.editingId;
      event.target.reset();

      selectedPhotoData = "";
      selectedPhotoDataList = [];
      selectedVideoDataList = [];

      if (photoPreview) photoPreview.innerHTML = "";
      if (videoPreview) videoPreview.innerHTML = "";

      updateOwnerPreview();
      ownerModal?.classList.add("hidden");
      render();

      alert(
        editingId
          ? "Votre annonce a été modifiée."
          : "Votre annonce a été envoyée. Elle est en attente de validation."
      );
    } catch (error) {
      console.error("Erreur lors de l'enregistrement de la villa :", error);

      alert(
        "Impossible d'enregistrer votre annonce : " +
        (error.message || "erreur inconnue")
      );
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  }
);

// ===============================
// AUTHENTIFICATION
// ===============================

const authForm =
  document.getElementById("authForm");

const authTitle =
  document.getElementById("authTitle");

const authSubmit =
  document.getElementById("authSubmit");

const authToggle =
  document.getElementById("authToggle");

const authModal =
  document.getElementById("authModal");

const openLogin =
  document.getElementById("openLogin");

const openSignup =
  document.getElementById("openSignup");

const closeAuth =
  document.getElementById("closeAuth");

let authMode = "login";
let authRole = "locataire";

// ===============================
// MISE À JOUR AUTH
// ===============================


function updateAuth() {
  if (!authTitle || !authSubmit) return;

  const signup = authMode === "signup";

  authTitle.textContent = signup
    ? "Créer un compte"
    : "Se connecter";

  authSubmit.textContent = signup
    ? "Créer mon compte"
    : "Se connecter";

  const nameLabel =
    document.getElementById("authNameLabel");

  const nameField =
    document.getElementById("authName");

  const roleGroup =
    document.getElementById("authRoleGroup");

  const roleSwitch =
    document.querySelector(".role-switch");

  const forgotButton =
    document.getElementById("forgotPasswordBtn");

  if (nameLabel) {
    nameLabel.hidden = !signup;
  }

  if (nameField) {
    nameField.required = signup;
  }

  if (roleGroup) {
    roleGroup.hidden = !signup;
  }

  if (roleSwitch) {
    roleSwitch.hidden = !signup;
  }

  if (forgotButton) {
    forgotButton.hidden = signup;
  }

  if (authToggle) {
    authToggle.textContent = signup
      ? "J’ai déjà un compte → Se connecter"
      : "Pas encore de compte ? Créer un compte";
  }
}

// ===============================
// CHOIX DU RÔLE
// ===============================

document.querySelectorAll(".role").forEach(
  button => {
    button.addEventListener(
      "click",
      event => {
        event.preventDefault();
        event.stopPropagation();

        authRole =
          button.dataset.role ||
          "locataire";

        document
          .querySelectorAll(".role")
          .forEach(item =>
            item.classList.remove("active")
          );

        button.classList.add("active");

        console.log(
          "Rôle sélectionné :",
          authRole
        );
      }
    );
  }
);

// ===============================
// OUVRIR CONNEXION
// ===============================

function openAuth(mode) {
  authMode = mode;

  updateAuth();

  authModal?.classList.remove("hidden");
}

openLogin?.addEventListener(
  "click",
  event => {
    event.preventDefault();

    const session = getSession();

    if (session) {
      dashboard?.scrollIntoView({
        behavior: "smooth"
      });
      return;
    }

    openAuth("login");
  }
);

openSignup?.addEventListener(
  "click",
  event => {
    event.preventDefault();

    openAuth("signup");
  }
);

closeAuth?.addEventListener(
  "click",
  () => {
    authModal?.classList.add("hidden");
  }
);

authToggle?.addEventListener(
  "click",
  event => {
    event.preventDefault();

    authMode =
      authMode === "login"
        ? "signup"
        : "login";

    updateAuth();
  }
);


const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");

forgotPasswordBtn?.addEventListener("click", async () => {
  const emailInput = document.getElementById("email");
  const email = emailInput?.value.trim().toLowerCase() || "";

  if (!email) {
    alert("Entre d'abord ton adresse e-mail dans le champ Email.");
    emailInput?.focus();
    return;
  }

  if (!window.supabaseClient) {
    alert("Connexion à Supabase impossible.");
    return;
  }

  try {
    const { error } =
      await window.supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + window.location.pathname
      });

    if (error) throw error;

    alert("Demande envoyée ! Vérifie tes e-mails et tes courriers indésirables.");
  } catch (error) {
    console.error("Erreur de réinitialisation :", error);
    alert("Erreur : " + error.message);
  }
});

 // ===== RÉINITIALISATION DU MOT DE PASSE =====

const resetPasswordForm = document.getElementById("resetPasswordForm");
if (resetPasswordForm) {
  resetPasswordForm.hidden = true;
}

const resetAuthForm = document.getElementById("authForm");
const resetPasswordMessage = document.getElementById("resetPasswordMessage");

if (resetPasswordForm) {
  resetPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
     event.stopPropagation();

    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmNewPassword").value;

    if (newPassword !== confirmPassword) {
      resetPasswordMessage.textContent = "Les deux mots de passe ne correspondent pas.";
      return;
    }

    if (!window.supabaseClient) {
      resetPasswordMessage.textContent = "Connexion à Supabase impossible.";
      return;
    }

    try {
      resetPasswordMessage.textContent = "Enregistrement en cours...";

      const { error } = await window.supabaseClient.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      resetPasswordMessage.textContent =
        "Mot de passe modifié ! Tu peux maintenant te connecter.";

      resetPasswordForm.reset();
      resetPasswordForm.hidden = true;

     if (resetAuthForm) resetAuthForm.hidden = false;
    } catch (error) {
      console.error("Erreur nouveau mot de passe :", error);
      resetPasswordMessage.textContent =
        "Erreur : " + error.message;
    }
  });
}

window.supabaseClient?.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY" && session) {
   if (resetAuthForm) resetAuthForm.hidden = true;
    if (resetPasswordForm) resetPasswordForm.hidden = false;
  }
});


 // ===============================
 // CONNEXION / INSCRIPTION SUPABASE
 // ===============================

 authForm?.addEventListener("submit", async event => {
   event.preventDefault();
       if (event.target !== authForm) return;

   const email = document.getElementById("email")?.value
     .trim().toLowerCase() || "";

   const password = document.getElementById("password")?.value || "";

   const name =
     document.getElementById("authName")?.value.trim() || "";

const roleSelect = document.getElementById("authRoleSelect");

const role = ["locataire", "proprietaire"].includes(roleSelect?.value)
  ? roleSelect.value
  : "locataire";

   if (!email || !password) {
     alert("Veuillez remplir votre email et votre mot de passe.");
     return;
   }

   if (!window.supabaseClient) {
     alert("Connexion à Supabase impossible. Vérifiez la configuration.");
     return;
   }

   authSubmit && (authSubmit.disabled = true);

   try {
    
// INSCRIPTION
if (authMode === "signup") {
  const { data, error } =
    await window.supabaseClient.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          "https://villalink-senegal.github.io/villalink/",

        data: {
          full_name: name || "Utilisateur",
          role
        }
      }
    });

  if (error) throw error;

  if (!data.session) {
    alert(
      "Compte créé ! Consultez votre boîte mail pour confirmer votre adresse, puis connectez-vous."
    );
    return;
  }

  const session = {
    id: data.user.id,
    name: name || "Utilisateur",
    email: data.user.email,
    role
  };

  localStorage.setItem(
    "villalink_session",
    JSON.stringify(session)
  );

  authModal?.classList.add("hidden");
  showDashboard(session);
  return;
}

     // CONNEXION
     const { data, error } =
       await window.supabaseClient.auth.signInWithPassword({
         email,
         password
       });


if (error) throw error;

const user = data.user;

const { data: profile, error: profileError } =
  await window.supabaseClient
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

if (profileError) {
  throw profileError;
}

if (!profile) {
  throw new Error(
    "Ton compte a été créé, mais ton profil est introuvable dans Supabase. Vérifie la création du profil."
  );
}


const session = {
  id: user.id,
  name: profile.full_name || user.email,
  email: user.email,
  role: profile.role
};

     localStorage.setItem(
       "villalink_session",
       JSON.stringify(session)
     );

     authModal?.classList.add("hidden");
     showDashboard(session);

   } catch (error) {
     console.error("Erreur d'authentification :", error);
     alert("Erreur : " + error.message);
   } finally {
     if (authSubmit) authSubmit.disabled = false;
   }
 });

// ===============================
// TABLEAU DE BORD
// ===============================

function showDashboard(session) {
  if (!dashboard || !session) return;

  dashboard.classList.remove("hidden");
  dashboard.style.display = "block";
  dashboard.hidden = false;

  if (dashboardName) {
    dashboardName.textContent =
      session.name || "Utilisateur";
  }

  const role =
    session.role || "locataire";

  if (dashboardRole) {
    dashboardRole.textContent =
      role === "admin"
        ? "🛡️ Administrateur"
        : role === "proprietaire"
        ? "🏠 Propriétaire"
        : "👤 Locataire";
  }

  document
    .querySelectorAll(".owner-only")
    .forEach(element => {
      element.style.display =
        role === "proprietaire"
          ? ""
          : "none";
    });

  document
    .querySelectorAll(".admin-only")
    .forEach(element => {
      element.classList.toggle(
        "hidden",
        role !== "admin"
      );
    });

  if (openLogin) {
    openLogin.textContent =
      "Mon espace";
  }

  if (openSignup) {
    openSignup.style.display =
      "none";
  }

  dashboard.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function hideDashboard() {
  dashboard?.classList.add("hidden");

  if (openLogin) {
    openLogin.textContent =
      "Se connecter";
  }

  if (openSignup) {
    openSignup.style.display =
      "";
  }
}

document
  .getElementById("logoutBtn")
  ?.addEventListener(
    "click",
    () => {
      localStorage.removeItem(
        "villalink_session"
      );

      hideDashboard();

      alert(
        "Vous êtes déconnecté de VillaLink."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }
  );

// ===============================
// MES VILLAS
// ===============================

function showMyVillas() {
  const session = getSession();

  if (
    !session ||
    session.role !== "proprietaire"
  ) {
    alert(
      "Cette section est réservée aux propriétaires."
    );
    return;
  }

  const mine =
  getCustom().filter(
    villa =>
      String(villa.ownerEmail)
        .toLowerCase() ===
      String(session.email)
        .toLowerCase()
  );

const total = mine.length;

const published =
  mine.filter(
    villa => villa.status === "publie"
  ).length;

const waiting =
  mine.filter(
    villa => villa.status === "attente"
  ).length;

const refused =
  mine.filter(
    villa => villa.status === "refuse"
  ).length;

if (!myVillasGrid) return;
  const statsBox = document.getElementById(
  "ownerStats"
);

if (statsBox) {
  statsBox.innerHTML = `
    <div class="owner-stat">
      <strong>${total}</strong>
      <span>Total</span>
    </div>

    <div class="owner-stat">
      <strong>${published}</strong>
      <span>Publiées</span>
    </div>

    <div class="owner-stat">
      <strong>${waiting}</strong>
      <span>En attente</span>
    </div>

    <div class="owner-stat">
      <strong>${refused}</strong>
      <span>Refusées</span>
    </div>
  `;
}

  if (!mine.length) {
    myVillasGrid.innerHTML = `
      <div class="empty">
        <h3>Aucune villa</h3>
        <p>Vous n'avez pas encore publié de villa.</p>
      </div>
    `;

    myVillasPanel?.classList.remove(
      "hidden"
    );

    return;
  }

  myVillasGrid.innerHTML =
    mine.map(villa => `
      <article class="my-villa-card">

        <div
          class="my-villa-img"
          style="background-image:url('${safe(
            villa.images?.[0] ||
            villa.image
          )}')"
        ></div>

        <div class="my-villa-body">

          <div class="eyebrow">
            ${safe(villa.location)}
          </div>

          <h4>
            ${safe(villa.title)}
          </h4>

          <p>
            🛏 ${safe(villa.rooms)}
            chambres ·
            ${price(villa.price)}
          </p>

          <div class="listing-status">
            ${
              villa.status === "publie"
                ? "🟢 Publiée"
                : villa.status === "refuse"
                ? "🔴 Refusée"
                : "🟠 En attente"
            }
          </div>

          <div class="my-villa-actions">

            <button
              type="button"
              class="btn outline"
              data-my-villa="${villa.id}"
            >
              Voir
            </button>

            <button
              type="button"
              class="btn outline"
              data-edit-villa="${villa.id}"
            >
              Modifier
            </button>

            <button
              type="button"
              class="btn danger"
              data-delete-villa="${villa.id}"
            >
              Supprimer
            </button>

          </div>

        </div>

      </article>
    `).join("");

  myVillasGrid
  .querySelectorAll("[data-my-villa]")
  .forEach(button => {
    button.onclick = () => {
      openVilla(button.dataset.myVilla);
    };
  });

  myVillasGrid
    .querySelectorAll("[data-delete-villa]")
    .forEach(button => {
      button.onclick = () =>
        deleteMyVilla(
          Number(
            button.dataset.deleteVilla
          )
        );
    });
  
  myVillasGrid
  .querySelectorAll("[data-edit-villa]")
  .forEach(button => {
    button.onclick = () =>
      editVilla(
        Number(
          button.dataset.editVilla
        )
      );
  });

  myVillasPanel?.classList.remove(
    "hidden"
  );

  myVillasPanel?.scrollIntoView({
    behavior: "smooth"
  });
}
   
// ===============================
// CHARGER LES NOTIFICATIONS PROPRIÉTAIRE
// ===============================

async function loadOwnerNotifications() {
  const session = getSession();
  const client = window.supabaseClient;

  const list = document.getElementById(
    "ownerNotificationsList"
  );

  const counter = document.getElementById(
    "ownerNotificationsCount"
  );

  if (
    !session ||
    session.role !== "proprietaire" ||
    !client ||
    !list
  ) return;

  list.innerHTML = "<p>Chargement...</p>";

  try {
    const { data, error } = await client
      .from("notifications")
      .select("*")
      .eq("user_id", session.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const notifications = data || [];

    const unread = notifications.filter(
      n => !n.is_read
    ).length;

    if (counter) {
      counter.textContent = unread;
    }

    if (notifications.length === 0) {
      list.innerHTML =
        "<p>Aucune notification pour le moment.</p>";
      return;
    }

    list.innerHTML = notifications.map(n => `
      <article class="my-villa-card">
        <div class="my-villa-body">
          <h3>${safe(n.title)}</h3>
          <p>${safe(n.message)}</p>
          <small>
            ${new Date(n.created_at).toLocaleString("fr-FR")}
          </small>

          ${
            !n.is_read
              ? `<button
                  class="btn outline"
                  data-notification-read="${n.id}">
                  Marquer comme lue
                </button>`
              : "<p>✓ Lue</p>"
          }
        </div>
      </article>
    `).join("");

    list.querySelectorAll("[data-notification-read]")
      .forEach(button => {
        button.addEventListener("click", async () => {
          const { error } = await client
            .from("notifications")
            .update({ is_read: true })
            .eq("id", button.dataset.notificationRead)
            .eq("user_id", session.id);

          if (error) {
            alert(error.message);
            return;
          }

          await loadOwnerNotifications();
        });
      });

  } catch (error) {
    console.error("Erreur notifications :", error);

    list.innerHTML = `
      <p>Impossible de charger les notifications :
      ${safe(error.message)}</p>
    `;
  }
}

// ===============================
// MES RÉSERVATIONS PROPRIÉTAIRE
// ===============================

// ===============================
// CALENDRIER DES DISPONIBILITÉS
// ===============================

async function showOwnerCalendar() {
  const session = getSession();
  const client = window.supabaseClient;

  const panel = document.getElementById("ownerCalendarPanel");
  const select = document.getElementById("calendarVillaSelect");
  const list = document.getElementById("ownerBlockedDatesList");

  if (!session || session.role !== "proprietaire") {
    alert("Cette section est réservée aux propriétaires.");
    return;
  }

  if (!panel || !select || !list || !client) return;

  panel.classList.remove("hidden");
  panel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  select.innerHTML = '<option value="">Chargement des villas...</option>';
  list.innerHTML = "<p>Chargement des périodes bloquées...</p>";

  try {
    const { data: villas, error } = await client
      .from("villas")
      .select("id, title, location")
      .eq("owner_id", session.id);

    if (error) throw error;

    if (!villas || villas.length === 0) {
      select.innerHTML = '<option value="">Aucune villa trouvée</option>';
      list.innerHTML = "<p>Vous n'avez pas encore de villa enregistrée.</p>";
      return;
    }

    select.innerHTML =
      '<option value="">Sélectionner une villa</option>' +
      villas.map(villa => `
        <option value="${villa.id}">
          ${safe(villa.title)} — ${safe(villa.location || "")}
        </option>
      `).join("");

    list.innerHTML = `
  <p>Sélectionnez une villa pour consulter ses périodes bloquées.</p>
`;

// Sélectionner automatiquement la première villa
select.value = villas[0].id;

// Charger le calendrier et les périodes bloquées
await loadOwnerBlockedDates();

  } catch (error) {
    console.error("Erreur calendrier :", error);

    select.innerHTML = '<option value="">Erreur de chargement</option>';
    list.innerHTML = `
      <p>Impossible de charger les villas : ${safe(error.message)}</p>
    `;
  }
}

// ===============================
// CALENDRIER MENSUEL VISUEL
// ===============================

let ownerCalendarCurrentDate = new Date();
let ownerCalendarBookings = [];
let ownerCalendarBlocks = [];

async function loadOwnerMonthlyCalendar() {
  const client = window.supabaseClient;
  const select = document.getElementById("calendarVillaSelect");
  const grid = document.getElementById("ownerCalendarGrid");

  if (!client || !select || !grid) return;

  const villaId = select.value;

  console.log("CALENDRIER - villaId :", villaId);

  if (!villaId) {
    grid.innerHTML = "<p>Sélectionnez une villa pour afficher le calendrier.</p>";
    return;
  }

  const { data, error } = await client
    .from("villa_blocked_dates")
    .select("id, villa_id, start_date, end_date, reason")
    .eq("villa_id", villaId);

  console.log("CALENDRIER - données :", data);
  console.log("CALENDRIER - erreur :", error);

  if (error) {
    grid.innerHTML = `<p>Erreur : ${safe(error.message)}</p>`;
    return;
  }

  ownerCalendarBlocks = data || [];

  console.log("CALENDRIER - blocs chargés :", ownerCalendarBlocks);

  renderOwnerMonthlyCalendar();
}

function renderOwnerMonthlyCalendar() {
  const grid = document.getElementById("ownerCalendarGrid");
  const title = document.getElementById("calendarMonthTitle");

  if (!grid || !title) return;

  const year = ownerCalendarCurrentDate.getFullYear();
  const month = ownerCalendarCurrentDate.getMonth();

  const monthName = ownerCalendarCurrentDate.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric"
  });

  title.textContent =
    monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const weekdays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let html = weekdays.map(day =>
    `<div class="calendar-weekday">${day}</div>`
  ).join("");

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="calendar-empty"></div>`;
  }

  const today = new Date();
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0")
    ].join("-");

    const booking = ownerCalendarBookings.find(item =>
      item.start_date <= dateKey && dateKey < item.end_date
    );

    const block = ownerCalendarBlocks.find(item =>
      item.start_date <= dateKey && dateKey < item.end_date
    );

    let status = "available";
    let label = "Disponible";

    if (booking) {
      status = "booked";
      label = "Réservée";
    } else if (block) {
      status = "blocked";
      label = block.reason || "Bloquée";
    }

    const todayClass = dateKey === todayKey ? " today" : "";

    html += `
      <div
        class="calendar-day ${status}${todayClass}"
        title="${safe(label)}"
        aria-label="${day} : ${safe(label)}">
        ${day}
      </div>
    `;
  }

  grid.innerHTML = html;
}

// Navigation entre les mois
document.getElementById("calendarPrevMonth")
  ?.addEventListener("click", () => {
    ownerCalendarCurrentDate = new Date(
      ownerCalendarCurrentDate.getFullYear(),
      ownerCalendarCurrentDate.getMonth() - 1,
      1
    );

    renderOwnerMonthlyCalendar();
  });

document.getElementById("calendarNextMonth")
  ?.addEventListener("click", () => {
    ownerCalendarCurrentDate = new Date(
      ownerCalendarCurrentDate.getFullYear(),
      ownerCalendarCurrentDate.getMonth() + 1,
      1
    );

    renderOwnerMonthlyCalendar();
  });

// ===============================
// AFFICHER LES PÉRIODES BLOQUÉES
// ===============================

document
  .getElementById("calendarVillaSelect")
  ?.addEventListener("change", loadOwnerBlockedDates);


async function loadOwnerBlockedDates() {
  const client = window.supabaseClient;
  const select = document.getElementById("calendarVillaSelect");
  const list = document.getElementById("ownerBlockedDatesList");

  if (!client || !select || !list) return;

  const villaId = select.value;

if (!villaId) {
  list.innerHTML = "<p>Sélectionnez une villa.</p>";
  await loadOwnerMonthlyCalendar();
  return;
}

await loadOwnerMonthlyCalendar();

  list.innerHTML = "<p>Chargement des périodes...</p>";

  try {
    const { data, error } = await client
      .from("villa_blocked_dates")
      .select("id, start_date, end_date, reason")
      .eq("villa_id", villaId)
      .order("start_date", { ascending: true });

    if (error) throw error;

    if (!data || data.length === 0) {
      list.innerHTML = "<p>Aucune période bloquée pour cette villa.</p>";
      return;
    }

    list.innerHTML = data.map(period => `
      <article class="my-villa-card">
        <div class="my-villa-body">
          <p><strong>Du :</strong> ${new Date(period.start_date + "T00:00:00").toLocaleDateString("fr-FR")}</p>
          <p><strong>Au :</strong> ${new Date(period.end_date + "T00:00:00").toLocaleDateString("fr-FR")}</p>
          <p><strong>Motif :</strong> ${safe(period.reason)}</p>

          <button
            type="button"
            class="btn outline unblock-period-btn"
            data-block-id="${period.id}">
            Débloquer cette période
          </button>
        </div>
      </article>
    `).join("");

    list.querySelectorAll(".unblock-period-btn").forEach(button => {
      button.addEventListener("click", () => {
        unblockVillaDates(button.dataset.blockId);
      });
    });

  } catch (error) {
    console.error("Erreur périodes bloquées :", error);
    list.innerHTML = `<p>Impossible de charger les périodes : ${safe(error.message)}</p>`;
  }
}

async function unblockVillaDates(blockId) {
  const session = getSession();
  const client = window.supabaseClient;

  if (!session || session.role !== "proprietaire" || !client) {
    alert("Accès réservé au propriétaire.");
    return;
  }

  const confirmed = confirm(
    "Veux-tu vraiment débloquer cette période ?"
  );

  if (!confirmed) return;

  try {
    const { error } = await client
      .from("villa_blocked_dates")
      .delete()
      .eq("id", blockId)
      .eq("owner_id", session.id);

    if (error) throw error;

    alert("Période débloquée avec succès.");

    await loadOwnerBlockedDates();

  } catch (error) {
    console.error("Erreur de déblocage :", error);
    alert(
      error.message || "Impossible de débloquer cette période."
    );
  }
}

// ===============================
// BLOQUER UNE PÉRIODE
// ===============================

document
  .getElementById("blockVillaDatesBtn")
  ?.addEventListener("click", blockVillaDates);

async function blockVillaDates() {
  const session = getSession();
  const client = window.supabaseClient;

  const villaSelect = document.getElementById("calendarVillaSelect");
  const startInput = document.getElementById("calendarStartDate");
  const endInput = document.getElementById("calendarEndDate");
  const reasonSelect = document.getElementById("calendarBlockReason");
  const button = document.getElementById("blockVillaDatesBtn");

  const villaId = villaSelect?.value;
  const startDate = startInput?.value;
  const endDate = endInput?.value;
  const reason = reasonSelect?.value;

  if (!session || session.role !== "proprietaire" || !client) return;

  if (!villaId) {
    alert("Sélectionne une villa.");
    return;
  }

  if (!startDate || !endDate || startDate >= endDate) {
    alert("Vérifie les dates : la date de fin doit être après la date de début.");
    return;
  }

  if (!button) return;
button.disabled = true;

  try {
    // Vérifier les réservations déjà confirmées
    const { data: bookings, error: bookingError } = await client
      .from("bookings")
      .select("id")
      .eq("villa_id", villaId)
      .eq("status", "confirmed")
      .lt("start_date", endDate)
      .gt("end_date", startDate);

    if (bookingError) throw bookingError;

    if (bookings && bookings.length > 0) {
      alert("Impossible de bloquer cette période : une réservation est déjà confirmée.");
      return;
    }
// Vérifier les périodes déjà bloquées
const { data: existingBlocks, error: blockError } = await client
  .from("villa_blocked_dates")
  .select("id")
  .eq("villa_id", villaId)
  .lt("start_date", endDate)
  .gt("end_date", startDate);

if (blockError) throw blockError;

if (existingBlocks && existingBlocks.length > 0) {
  alert(
    "Cette période chevauche déjà une période bloquée. Choisissez d'autres dates."
  );
  return;
}
    // Enregistrer la période
    const { error } = await client
      .from("villa_blocked_dates")
      .insert({
        villa_id: villaId,
        owner_id: session.id,
        start_date: startDate,
        end_date: endDate,
        reason: reason
      });

    if (error) throw error;

    alert("Période bloquée avec succès.");

    startInput.value = "";
    endInput.value = "";

    await loadOwnerBlockedDates();

  } catch (error) {
    console.error("Erreur blocage période :", error);
    alert(error.message || "Impossible de bloquer cette période.");
  } finally {
    button.disabled = false;
  }
}
async function showOwnerBookings() {
  const session = getSession();
  const client = window.supabaseClient;

  const panel = document.getElementById(
    "ownerBookingsPanel"
  );

  const list = document.getElementById(
    "ownerBookingsList"
  );

  if (
    !session ||
    session.role !== "proprietaire"
  ) {
    alert("Cette section est réservée aux propriétaires.");
    return;
  }

  if (!panel || !list || !client) return;

  panel.classList.remove("hidden");
  list.innerHTML = "<p>Chargement des réservations...</p>";

  panel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  try {
    // Récupérer les réservations du propriétaire
    const { data: bookings, error } = await client
      .from("bookings")
      .select(`
        id,
        villa_id,
        tenant_id,
        start_date,
        end_date,
        nightly_price,
        total_amount,
        owner_amount,
        status,
        created_at
      `)
      .eq("owner_id", session.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!bookings || bookings.length === 0) {
      list.innerHTML = `
        <div class="empty">
          <h3>Aucune réservation pour le moment</h3>
          <p>Les demandes concernant vos villas apparaîtront ici.</p>
        </div>
      `;
      return;
    }

    // Récupérer les profils des locataires
    const tenantIds = [
      ...new Set(bookings.map(b => b.tenant_id))
    ];

   const { data: tenants, error: tenantError } =
  await client
    .from("profiles")
    .select("id, full_name")
    .in("id", tenantIds);

console.log("RÉSERVATIONS :", bookings);
console.log("PROFILS LOCATAIRES :", tenants);
console.log("ERREUR PROFILS :", tenantError);

    if (tenantError) throw tenantError;

    // Récupérer les noms des villas
    const villaIds = [
      ...new Set(bookings.map(b => b.villa_id))
    ];

    const { data: villas, error: villaError } =
      await client
        .from("villas")
        .select("id, title, location")
        .in("id", villaIds);

    if (villaError) throw villaError;

    const tenantMap = Object.fromEntries(
      (tenants || []).map(t => [t.id, t])
    );

    const villaMap = Object.fromEntries(
      (villas || []).map(v => [v.id, v])
    );

    list.innerHTML = bookings.map(booking => {
      const tenant = tenantMap[booking.tenant_id];
      const villa = villaMap[booking.villa_id];

      const statusLabels = {
        pending: "🟠 En attente",
        confirmed: "🟢 Confirmée",
        rejected: "🔴 Refusée"
      };

      const startDate = new Date(
        booking.start_date + "T00:00:00"
      ).toLocaleDateString("fr-FR");

      const endDate = new Date(
        booking.end_date + "T00:00:00"
      ).toLocaleDateString("fr-FR");

      return `
        <article class="my-villa-card">
          <div class="my-villa-body">

            <div class="eyebrow">
              ${safe(villa?.location || "Villa")}
            </div>

            <h3>
              ${safe(villa?.title || "Villa")}
            </h3>

            <p>
              <strong>Locataire :</strong>
              ${safe(tenant?.full_name || "Utilisateur")}
            </p>

            <p>
              <strong>Arrivée :</strong> ${startDate}
            </p>

            <p>
              <strong>Départ :</strong> ${endDate}
            </p>

            <p>
              <strong>Prix total :</strong>
              ${price(Number(booking.total_amount))}
            </p>

            <p>
              <strong>Votre montant :</strong>
              ${price(Number(booking.owner_amount))}
            </p>

            <div class="listing-status">
              ${statusLabels[booking.status] || safe(booking.status)}
            </div>

            ${
              booking.status === "pending"
                ? `
                  <div class="my-villa-actions">
                    <button
                      type="button"
                      class="btn primary"
                      data-booking-action="confirmed"
                      data-booking-id="${booking.id}">
                      Accepter
                    </button>

                    <button
                      type="button"
                      class="btn danger"
                      data-booking-action="rejected"
                      data-booking-id="${booking.id}">
                      Refuser
                    </button>
                  </div>
                `
                : ""
            }

          </div>
        </article>
      `;
    }).join("");

    // Connecter les boutons de réponse
    list.querySelectorAll("[data-booking-action]")
      .forEach(button => {
        button.addEventListener("click", async () => {
          await ownerRespondToBooking(
            button.dataset.bookingId,
            button.dataset.bookingAction
          );
        });
      });

  } catch (error) {
    console.error(
      "Erreur chargement réservations :",
      error
    );

    list.innerHTML = `
      <div class="empty">
        <h3>Impossible de charger les réservations</h3>
        <p>${safe(error.message || "Erreur inconnue")}</p>
      </div>
    `;
  }
}

// ===============================
// MES RÉSERVATIONS LOCATAIRE
// ===============================

async function showTenantBookings() {
  const session = getSession();
  const client = window.supabaseClient;

  const panel = document.getElementById("tenantBookingsPanel");
  const list = document.getElementById("tenantBookingsList");

  if (!session || session.role !== "locataire") {
    alert("Cette section est réservée aux locataires.");
    return;
  }

  if (!panel || !list || !client) return;

  panel.classList.remove("hidden");
  list.innerHTML = "<p>Chargement de vos réservations...</p>";

  panel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  try {
    const { data: bookings, error } = await client
      .from("bookings")
      .select(`
        id,
        villa_id,
        start_date,
        end_date,
        nightly_price,
        total_amount,
        status,
        created_at
      `)
      .eq("tenant_id", session.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!bookings || bookings.length === 0) {
      list.innerHTML = `
        <div class="empty">
          <h3>Aucune réservation pour le moment</h3>
          <p>Vos demandes de réservation apparaîtront ici.</p>
        </div>
      `;
      return;
    }

    const villaIds = [
      ...new Set(bookings.map(b => b.villa_id))
    ];

    const { data: villas, error: villaError } = await client
      .from("villas")
      .select("id, title, location")
      .in("id", villaIds);

    if (villaError) throw villaError;

    const villaMap = Object.fromEntries(
      (villas || []).map(v => [v.id, v])
    );

    const statusInfo = {
      pending: {
        label: "🟠 En attente",
        message: "Votre demande attend la réponse du propriétaire."
      },
      confirmed: {
        label: "🟢 Confirmée",
        message: "Bonne nouvelle ! Votre réservation est acceptée."
      },
      rejected: {
        label: "🔴 Refusée",
        message: "Le propriétaire a refusé cette demande."
      },
      cancelled: {
        label: "⚪ Annulée",
        message: "Cette réservation a été annulée."
      },
      completed: {
        label: "✔️ Terminée",
        message: "Cette réservation est terminée."
      }
    };

    list.innerHTML = bookings.map(booking => {
      const villa = villaMap[booking.villa_id];
      const status = statusInfo[booking.status] || {
        label: safe(booking.status),
        message: ""
      };

      const startDate = new Date(
        booking.start_date + "T00:00:00"
      ).toLocaleDateString("fr-FR");

      const endDate = new Date(
        booking.end_date + "T00:00:00"
      ).toLocaleDateString("fr-FR");

      return `
        <article class="my-villa-card">
          <div class="my-villa-body">

            <div class="eyebrow">
              ${safe(villa?.location || "Villa")}
            </div>

            <h3>${safe(villa?.title || "Villa")}</h3>

            <p><strong>Arrivée :</strong> ${startDate}</p>

            <p><strong>Départ :</strong> ${endDate}</p>

            <p>
              <strong>Prix total :</strong>
              ${price(Number(booking.total_amount))}
            </p>

            <div class="listing-status">
              ${status.label}
            </div>

            <p>${status.message}</p>
${booking.status === "pending" ? `
  <button
    class="btn outline cancel-tenant-booking"
    data-booking-id="${safe(booking.id)}">
    Annuler ma demande
  </button>
` : ""}
          </div>
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Erreur réservations locataire :", error);

    list.innerHTML = `
      <div class="empty">
        <h3>Impossible de charger vos réservations</h3>
        <p>${safe(error.message || "Erreur inconnue")}</p>
      </div>
    `;

  }
}

// ===============================
// ANNULER UNE DEMANDE LOCATAIRE
// ===============================

async function cancelTenantBooking(bookingId) {
  const session = getSession();
  const client = window.supabaseClient;

  if (!session || session.role !== "locataire" || !client) {
    alert("Connexion locataire requise.");
    return;
  }

  if (!confirm("Veux-tu vraiment annuler cette demande de réservation ?")) {
    return;
  }

  try {
    const { data, error } = await client
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", bookingId)
      .eq("tenant_id", session.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      alert("Cette réservation n'est plus en attente ou tu ne peux pas la modifier.");
      await showTenantBookings();
      return;
    }

    alert("Ta demande a bien été annulée !");
    await showTenantBookings();

  } catch (error) {
    console.error("Erreur annulation réservation :", error);
    alert("Impossible d'annuler : " + error.message);
  }
}

// Bouton Mes réservations
document

  .getElementById("tenantBookingsBtn")
  ?.addEventListener("click", showTenantBookings);

// Bouton Masquer les réservations
document
  .getElementById("closeTenantBookings")
  ?.addEventListener("click", () => {
    document
      .getElementById("tenantBookingsPanel")
      ?.classList.add("hidden");
  });

// ===============================
// RÉPONDRE À UNE RÉSERVATION
// ===============================


async function ownerRespondToBooking(bookingId, status) {
  const client = window.supabaseClient;

  if (!client) {
    alert("Connexion à Supabase indisponible.");
    return;
  }

  if (!["confirmed", "rejected"].includes(status)) {
    alert("Statut invalide.");
    return;
  }

  // Ouvrir le formulaire pour un refus
  if (status === "rejected") {
    const modal = document.getElementById("bookingRejectModal");

    if (!modal) {
      alert("Formulaire de refus introuvable.");
      return;
    }

    modal.dataset.bookingId = bookingId;

    document.getElementById("bookingRejectReason").value = "";
    document.getElementById("bookingRejectOther").value = "";
    document.getElementById("bookingRejectMessage").value = "";
    document.getElementById("bookingRejectOtherGroup").classList.add("hidden");

    modal.classList.remove("hidden");
    return;
  }

  // Accepter la réservation
  try {
    const { error } = await client.rpc("owner_respond_booking", {
      p_booking_id: bookingId,
      p_status: "confirmed",
      p_reason: null,
      p_message: null
    });

    if (error) throw error;

    alert("Réservation acceptée avec succès !");
    await showOwnerBookings();

  } catch (error) {
    console.error("Erreur réponse réservation :", error);
    alert(error.message || "Impossible de traiter cette réservation.");
  }
}


// ===============================
// GESTION DU FORMULAIRE DE REFUS
// ===============================

const bookingRejectModal = document.getElementById("bookingRejectModal");
const bookingRejectReason = document.getElementById("bookingRejectReason");
const bookingRejectOtherGroup = document.getElementById("bookingRejectOtherGroup");

// Afficher le champ "Autre motif"
bookingRejectReason?.addEventListener("change", () => {
  if (bookingRejectReason.value === "Autre motif") {
    bookingRejectOtherGroup?.classList.remove("hidden");
  } else {
    bookingRejectOtherGroup?.classList.add("hidden");
  }
});

// Fermer le formulaire
function closeBookingRejectModal() {
  bookingRejectModal?.classList.add("hidden");

  if (bookingRejectModal) {
    delete bookingRejectModal.dataset.bookingId;
  }
}

document.getElementById("closeBookingReject")
  ?.addEventListener("click", closeBookingRejectModal);

document.getElementById("cancelBookingReject")
  ?.addEventListener("click", closeBookingRejectModal);

// Enregistrer le refus
document.getElementById("confirmBookingReject")
  ?.addEventListener("click", async () => {
    const client = window.supabaseClient;
    const bookingId = bookingRejectModal?.dataset.bookingId;

    if (!client || !bookingId) {
      alert("Réservation introuvable.");
      return;
    }

    let reason = bookingRejectReason?.value || "";

    if (!reason) {
      alert("Choisis un motif de refus.");
      return;
    }

    if (reason === "Autre motif") {
      reason = document.getElementById("bookingRejectOther").value.trim();

      if (!reason) {
        alert("Précise le motif du refus.");
        return;
      }
    }

    const message =
      document.getElementById("bookingRejectMessage").value.trim() || null;

    const button = document.getElementById("confirmBookingReject");
    button.disabled = true;

    try {
      const { error } = await client.rpc("owner_respond_booking", {
        p_booking_id: bookingId,
        p_status: "rejected",
        p_reason: reason,
        p_message: message
      });

      if (error) throw error;

      closeBookingRejectModal();
      alert("Réservation refusée. Le locataire sera informé.");
      await showOwnerBookings();

    } catch (error) {
      console.error("Erreur refus réservation :", error);
      alert(error.message || "Impossible de refuser cette réservation.");
    } finally {
      button.disabled = false;
    }
  });

// Bouton MES VILLAS
document
  .getElementById("myVillasBtn")
  ?.addEventListener("click", showMyVillas);

// Bouton MES RÉSERVATIONS
document
  .getElementById("ownerBookingsBtn")
  ?.addEventListener("click", showOwnerBookings);

// Bouton MASQUER LES RÉSERVATIONS
document
  .getElementById("closeOwnerBookings")
  ?.addEventListener("click", () => {
    document
      .getElementById("ownerBookingsPanel")
      ?.classList.add("hidden");
  });
// Bouton NOTIFICATIONS PROPRIÉTAIRE
document
  .getElementById("ownerNotificationsBtn")
  ?.addEventListener("click", async () => {
    const panel = document.getElementById(
      "ownerNotificationsPanel"
    );

    if (!panel) return;

    panel.classList.remove("hidden");
    await loadOwnerNotifications();
  });

// Bouton MASQUER LES NOTIFICATIONS
document
  .getElementById("closeOwnerNotifications")
  ?.addEventListener("click", () => {
    document
      .getElementById("ownerNotificationsPanel")
      ?.classList.add("hidden");
  });
// ===============================
// BOUTON CALENDRIER PROPRIÉTAIRE
// ===============================

document.addEventListener("DOMContentLoaded", function () {
  const calendarBtn = document.getElementById("ownerCalendarBtn");

  if (calendarBtn) {
    calendarBtn.addEventListener("click", function () {
      console.log("Clic sur le calendrier détecté");
      showOwnerCalendar();
    });
  }
});

// Bouton MASQUER LE CALENDRIER
document
  .getElementById("closeOwnerCalendar")
  ?.addEventListener("click", () => {
    document
      .getElementById("ownerCalendarPanel")
      ?.classList.add("hidden");
  });
function deleteMyVilla(id) {
  const session = getSession();

  if (!session) return;

  const villas = getCustom();

  const villa =
    villas.find(
      item =>
        Number(item.id) === Number(id) &&
        String(item.ownerEmail)
          .toLowerCase() ===
          String(session.email)
            .toLowerCase()
    );

  if (!villa) return;

  if (
    !confirm(
      `Supprimer définitivement « ${villa.title} » ?`
    )
  ) {
    return;
  }

  saveCustom(
    villas.filter(
      item =>
        Number(item.id) !== Number(id)
    )
  );

  render();
  showMyVillas();

  alert("Villa supprimée.");
}
// ===============================
// MODIFIER UNE VILLA
// ===============================

function editVilla(id) {
  
  const session = getSession();

  if (
    !session ||
    session.role !== "proprietaire"
  ) {
    alert(
      "Cette section est réservée aux propriétaires."
    );
    return;
  }

  const villa =
    getCustom().find(
      item =>
        Number(item.id) === Number(id) &&
        String(item.ownerEmail)
          .toLowerCase() ===
        String(session.email)
          .toLowerCase()
    );

  if (!villa) {
    alert("Villa introuvable.");
    return;
  }

  if (!ownerForm) return;

  // Enregistrer l'identifiant de la villa en modification
  ownerForm.dataset.editingId = villa.id;

  // Remplir les champs
  const fields = {
    title: villa.title || "",
    location: villa.location || "",
    price: villa.price || "",
    rooms: villa.rooms || "",
    phone: villa.phone || "",
    description: villa.description || ""
  };

  Object.entries(fields).forEach(
    ([name, value]) => {
      const field =
        ownerForm.querySelector(
          `[name="${name}"]`
        );

      if (field) {
        field.value = value;
      }
    }
  );

  // Remettre les équipements
  ownerForm
    .querySelectorAll(
      'input[name="amenity"]'
    )
    .forEach(input => {
      input.checked =
        Array.isArray(villa.amenities) &&
        villa.amenities.includes(
          input.value
        );
    });

  // Charger les photos existantes
  selectedPhotoDataList =
    Array.isArray(villa.images)
      ? [...villa.images]
      : villa.image
      ? [villa.image]
      : [];

  selectedPhotoData =
    selectedPhotoDataList[0] || "";

  if (photoPreview) {
    photoPreview.innerHTML = "";

    selectedPhotoDataList.forEach(
      data => {
        const box =
          document.createElement("div");

        box.className = "photo-thumb";

        box.innerHTML = `
          <img
            src="${data}"
            alt="Photo de villa"
          >

          <button
            type="button"
            class="remove-photo"
            title="Supprimer cette photo"
          >
            🗑️
          </button>
        `;

        photoPreview.appendChild(box);

        box
          .querySelector(".remove-photo")
          ?.addEventListener(
            "click",
            () => {
              const index =
                [...photoPreview.children]
                  .indexOf(box);

              if (index !== -1) {
                selectedPhotoDataList.splice(
                  index,
                  1
                );
              }

              selectedPhotoData =
                selectedPhotoDataList[0] || "";

              box.remove();

              updateOwnerPreview();
            }
          );
      }
    );
  }

  // Charger les vidéos existantes
  selectedVideoDataList =
    Array.isArray(villa.videos)
      ? [...villa.videos]
      : [];

  if (videoPreview) {
    videoPreview.innerHTML = "";

    selectedVideoDataList.forEach(
      data => {
        const box =
          document.createElement("div");

        box.className = "photo-thumb";

        box.innerHTML = `
          <video
            src="${data}"
            controls
            playsinline
            style="width:100%;border-radius:12px;"
          ></video>

          <button
            type="button"
            class="remove-video"
            title="Supprimer cette vidéo"
          >
            🗑️
          </button>
        `;

        videoPreview.appendChild(box);

        box
          .querySelector(".remove-video")
          ?.addEventListener(
            "click",
            () => {
              const index =
                [...videoPreview.children]
                  .indexOf(box);

              if (index !== -1) {
                selectedVideoDataList.splice(
                  index,
                  1
                );
              }

              box.remove();
            }
          );
      }
    );
  }

  updateOwnerPreview();

  // Ouvrir le formulaire
  ownerModal?.classList.remove("hidden");

  ownerModal?.scrollIntoView({
    behavior: "smooth"
  });
}

// ===============================
// ADMINISTRATION
// ===============================


let adminFilter = "toutes";
let adminSearch = "";
let adminSupabaseVillas = [];

function mapAdminVilla(row) {
  return {
    id: row.id,
    owner_id: row.owner_id,
    title: row.title || "Villa sans titre",
    location: row.location || "",
    price: Number(row.price || 0),
    rooms: row.rooms || 0,
    phone: row.phone || "",
    description: row.description || "",
    images: Array.isArray(row.photos) ? row.photos : [],
    image: row.photos?.[0] || "",
    videos: Array.isArray(row.videos) ? row.videos : [],
    amenities: [],
    status: row.status,
    ownerName: "Propriétaire",
    ownerEmail: ""
  };
}

async function showAdmin() {
  const session = getSession();
  const client = window.supabaseClient;

  if (!session || session.role !== "admin") {
    alert("Accès réservé à l’administrateur.");
    return;
  }

  if (!client) {
    alert("Connexion à Supabase indisponible.");
    return;
  }

  if (adminGrid) {
    adminGrid.innerHTML = `
      <div class="empty">
        <h3>Chargement des annonces...</h3>
      </div>
    `;
  }

  adminPanel?.classList.remove("hidden");

  const { data, error } = await client.rpc(
    "admin_list_villas"
  );

  if (error) {
    console.error(
      "Erreur de chargement des annonces :",
      error
    );

    if (adminGrid) {
      adminGrid.innerHTML = `
        <div class="empty">
          <h3>Impossible de charger les annonces</h3>
          <p>Vérifie la connexion à Supabase.</p>
        </div>
      `;
    }

    alert(
      "Erreur lors du chargement des annonces. Consulte la console."
    );
    return;
  }

  adminSupabaseVillas = (data || []).map(
    mapAdminVilla
  );

  const localVillas = getCustom();

  const villas = [
    ...adminSupabaseVillas,
    ...localVillas.filter(
      local =>
        !adminSupabaseVillas.some(
          remote =>
            String(remote.id) === String(local.id)
        )
    )
  ];

  const waiting = villas.filter(
    villa => villa.status === "attente"
  ).length;

  const published = villas.filter(
    villa =>
      villa.status === "validee" ||
      villa.status === "publie"
  ).length;

  const refused = villas.filter(
    villa =>
      villa.status === "refusee" ||
      villa.status === "refuse"
  ).length;

  if (adminStats) {
    adminStats.innerHTML = `
      <div>
        <strong>${villas.length}</strong>
        <span>Total</span>
      </div>

      <div>
        <strong>${waiting}</strong>
        <span>En attente</span>
      </div>

      <div>
        <strong>${published}</strong>
        <span>Publiées</span>
      </div>

      <div>
        <strong>${refused}</strong>
        <span>Refusées</span>
      </div>
    `;
  }

  const search = adminSearch.trim().toLowerCase();

  const selectedStatus =
    adminFilter === "publie"
      ? "validee"
      : adminFilter === "refuse"
      ? "refusee"
      : adminFilter;

  const filtered = villas.filter(villa => {
    const statusOK =
      selectedStatus === "toutes" ||
      villa.status === selectedStatus;

    const text = [
      villa.title,
      villa.location,
      villa.ownerName,
      villa.ownerEmail,
      villa.owner_id
    ]
      .join(" ")
      .toLowerCase();

    return statusOK &&
      (!search || text.includes(search));
  });

  if (!adminGrid) return;

  adminGrid.innerHTML = filtered.length
    ? filtered.map(villa => {
        const isPublished =
          villa.status === "validee" ||
          villa.status === "publie";

        const isRefused =
          villa.status === "refusee" ||
          villa.status === "refuse";

        const statusLabel = isPublished
          ? "🟢 Publiée"
          : isRefused
          ? "🔴 Refusée"
          : "🟠 En attente";

        const image = villa.image || "";

        return `
          <article class="admin-card">
            <div
              class="admin-img"
              style="background-image:url('${safe(image)}')"
            ></div>

            <div class="admin-body">
              <div class="eyebrow">
                ${safe(villa.location)}
                · ${statusLabel}
              </div>

              <h4>${safe(villa.title)}</h4>

              <p>
                👤 ${safe(villa.ownerName || "Propriétaire")}
              </p>

              <p>
                🛏 ${safe(villa.rooms)}
                chambres · ${price(villa.price)}
              </p>

              <div class="admin-actions">
                <button
                  type="button"
                  class="btn outline"
                  data-admin-view="${safe(villa.id)}"
                >
                  Voir
                </button>

                ${
                  villa.status === "attente" ||
                  isRefused
                    ? `
                      <button
                        type="button"
                        class="btn primary"
                        data-admin-approve="${safe(villa.id)}"
                      >
                        ${isRefused ? "↻ Republier" : "✓ Accepter"}
                      </button>
                    `
                    : ""
                }

                ${
                  villa.status === "attente"
                    ? `
                      <button
                        type="button"
                        class="btn danger"
                        data-admin-refuse="${safe(villa.id)}"
                      >
                        ✕ Refuser
                      </button>
                    `
                    : ""
                }

                <button
                  type="button"
                  class="btn danger"
                  data-admin-delete="${safe(villa.id)}"
                >
                  🗑️ Supprimer
                </button>
              </div>
            </div>
          </article>
        `;
      }).join("")
    : `
      <div class="empty">
        <h3>Aucune annonce trouvée</h3>
      </div>
    `;

  adminGrid
    .querySelectorAll("[data-admin-view]")
    .forEach(button => {
      button.onclick = () => {
        openVilla(button.dataset.adminView);
      };
    });

  adminGrid
    .querySelectorAll("[data-admin-approve]")
    .forEach(button => {
      button.onclick = () => {
        adminSetStatus(
          button.dataset.adminApprove,
          "validee"
        );
      };
    });

  adminGrid
    .querySelectorAll("[data-admin-refuse]")
    .forEach(button => {
      button.onclick = () => {
        adminSetStatus(
          button.dataset.adminRefuse,
          "refusee"
        );
      };
    });

  adminGrid
    .querySelectorAll("[data-admin-delete]")
    .forEach(button => {
      button.onclick = () => {
        adminDelete(button.dataset.adminDelete);
      };
    });

  adminPanel?.scrollIntoView({
    behavior: "smooth"
  });
}

async function adminSetStatus(id, status) {
  const session = getSession();
  const client = window.supabaseClient;

  if (session?.role !== "admin" || !client) {
    alert("Accès réservé à l’administrateur.");
    return;
  }

  const { error } = await client.rpc(
    "admin_set_villa_status",
    {
      p_villa_id: id,
      p_status: status
    }
  );

  if (error) {
    console.error(
      "Erreur de modification du statut :",
      error
    );
    alert("Impossible de modifier cette annonce.");
    return;
  }

  await loadPublishedVillas();
  await showAdmin();

  alert(
    status === "validee"
      ? "✅ Annonce acceptée et publiée !"
      : "🔴 Annonce refusée."
  );
}

async function adminDelete(id) {
  const session = getSession();
  const client = window.supabaseClient;

  if (session?.role !== "admin" || !client) {
    alert("Accès réservé à l’administrateur.");
    return;
  }

  const villa = adminSupabaseVillas.find(
    item => String(item.id) === String(id)
  );

  if (!villa) {
    alert(
      "Cette annonce n’est pas dans Supabase. Elle ne peut pas être supprimée avec cette fonction."
    );
    return;
  }

  if (
    !confirm(
      `Supprimer définitivement « ${villa.title} » ?`
    )
  ) {
    return;
  }

  const { error } = await client.rpc(
    "admin_delete_villa",
    {
      p_villa_id: id
    }
  );

  if (error) {
    console.error(
      "Erreur de suppression :",
      error
    );
    alert("Impossible de supprimer cette annonce.");
    return;
  }

  await loadPublishedVillas();
  await showAdmin();

  alert("Annonce supprimée.");
}

document
  .getElementById("adminBtn")
  ?.addEventListener("click", showAdmin);

document
  .getElementById("closeAdmin")
  ?.addEventListener("click", () => {
    adminPanel?.classList.add("hidden");
  });


// ===============================
// FAVORIS - ESPACE
// ===============================

function showFavorites() {
  const session = getSession();

  if (!session) {
    alert(
      "Connectez-vous pour utiliser vos favoris."
    );
    return;
  }

  if (!favoritesGrid) return;

  const ids = getFavorites();

  const villas =
    allVillas().filter(
      villa =>
        ids.includes(Number(villa.id))
    );

  if (!villas.length) {
    favoritesGrid.innerHTML = `
      <div class="empty">
        <h3>Aucun favori pour le moment</h3>
        <p>Cliquez sur ❤️ pour enregistrer une villa.</p>
      </div>
    `;
  } else {
    favoritesGrid.innerHTML =
      villas.map(villa => `
        <article class="my-villa-card">

          <div
            class="my-villa-img"
            style="background-image:url('${safe(
              villa.image
            )}')"
          ></div>

          <div class="my-villa-body">

            <div class="eyebrow">
              ${safe(villa.location)}
            </div>

            <h4>
              ${safe(villa.title)}
            </h4>

            <p>
              🛏 ${safe(villa.rooms)}
              chambres ·
              ${price(villa.price)}
            </p>

            <button
              class="btn outline"
              data-favorite-view="${villa.id}"
            >
              Voir l’annonce
            </button>

            <button
              class="btn danger"
              data-remove-favorite="${villa.id}"
            >
              Retirer ❤️
            </button>

          </div>
        </article>
      `).join("");

    favoritesGrid
      .querySelectorAll(
        "[data-favorite-view]"
      )
      .forEach(button => {
        button.onclick = () =>
          openVilla(
            Number(
              button.dataset.favoriteView
            )
          );
      });

    favoritesGrid
      .querySelectorAll(
        "[data-remove-favorite]"
      )
      .forEach(button => {
        button.onclick = () => {
          saveFavorites(
            getFavorites().filter(
              id =>
                id !==
                Number(
                  button.dataset
                    .removeFavorite
                )
            )
          );

          showFavorites();
          render();
        };
      });
  }

  favoritesPanel?.classList.remove(
    "hidden"
  );

  favoritesPanel?.scrollIntoView({
    behavior: "smooth"
  });
}

document
  .getElementById("favoritesBtn")
  ?.addEventListener(
    "click",
    showFavorites
  );

// ===============================
// HISTORIQUE RECHERCHES
// ===============================

function getSearchHistory() {
  const session = getSession();

  if (!session?.email) return [];

  try {
    const data = JSON.parse(
      localStorage.getItem(
        "villalink_searches"
      ) || "{}"
    );

    return Array.isArray(
      data[session.email]
    )
      ? data[session.email]
      : [];
  } catch {
    return [];
  }
}

function saveSearch() {
  const session = getSession();

  if (!session?.email) return;

  const location =
    document.getElementById(
      "locationInput"
    )?.value.trim() || "";

  const rooms =
    document.getElementById(
      "roomsInput"
    )?.value || "";

  const max =
    document.getElementById(
      "priceInput"
    )?.value || "";

  if (!location && !rooms && !max) {
    return;
  }

  let data = {};

  try {
    data = JSON.parse(
      localStorage.getItem(
        "villalink_searches"
      ) || "{}"
    );
  } catch {}

  const list =
    Array.isArray(data[session.email])
      ? data[session.email]
      : [];

  const item = {
    id: Date.now(),
    location,
    rooms,
    max,
    date: new Date().toLocaleString(
      "fr-FR"
    )
  };

  data[session.email] = [
    item,
    ...list
  ].slice(0, 10);

  localStorage.setItem(
    "villalink_searches",
    JSON.stringify(data)
  );
}

function showSearches() {
  const session = getSession();

  if (!session) {
    alert(
      "Connectez-vous pour voir vos recherches."
    );
    return;
  }

  const panel =
    document.getElementById(
      "searchesPanel"
    );

  const searchGrid =
    document.getElementById(
      "searchesGrid"
    );

  if (!panel || !searchGrid) return;

  const list =
    getSearchHistory();

  if (!list.length) {
    searchGrid.innerHTML = `
      <div class="empty">
        <h3>Aucune recherche enregistrée</h3>
        <p>Vos recherches apparaîtront ici.</p>
      </div>
    `;
  } else {
    searchGrid.innerHTML =
      list.map(item => `
        <article class="search-history-card">

          <div>
            <div class="eyebrow">
              ${safe(item.date)}
            </div>

            <h4>
              ${safe(
                item.location ||
                "Toutes les villes"
              )}
            </h4>
          </div>

          <button
            class="btn outline"
            data-delete-search="${item.id}"
          >
            Supprimer
          </button>

        </article>
      `).join("");

    searchGrid
      .querySelectorAll(
        "[data-delete-search]"
      )
      .forEach(button => {
        button.onclick = () => {
          deleteSearch(
            Number(
              button.dataset.deleteSearch
            )
          );
        };
      });
  }

  panel.classList.remove("hidden");

  panel.scrollIntoView({
    behavior: "smooth"
  });
}

function deleteSearch(id) {
  const session = getSession();

  if (!session?.email) return;

  let data = {};

  try {
    data = JSON.parse(
      localStorage.getItem(
        "villalink_searches"
      ) || "{}"
    );
  } catch {}

  data[session.email] =
    getSearchHistory().filter(
      item =>
        Number(item.id) !== Number(id)
    );

  localStorage.setItem(
    "villalink_searches",
    JSON.stringify(data)
  );

  showSearches();
}

document
  .getElementById("searchesBtn")
  ?.addEventListener(
    "click",
    showSearches
  );

// ===============================
// MENU MOBILE
// ===============================

document
  .getElementById("menuBtn")
  ?.addEventListener(
    "click",
    () => {

      const nav =
        document.querySelector(
          ".header nav"
        );

      const actions =
        document.querySelector(
          ".header-actions"
        );

      nav?.classList.toggle(
        "mobile-open"
      );

      actions?.classList.toggle(
        "mobile-open"
      );
    }
  );

// ===============================
// SESSION EXISTANTE
// ===============================

function restoreSession() {
  const session = getSession();

  if (session) {
    showDashboard(session);
  }
}


 // ===============================
// INITIALISATION
// ===============================

updateAuth();
updateOwnerPreview();
render();
restoreSession();

loadPublishedVillas();

// ===============================
// CHARGER LES NOTIFICATIONS PROPRIÉTAIRE
// ===============================

async function loadOwnerNotifications() {
  const session = getSession();
  const client = window.supabaseClient;

  const list = document.getElementById(
    "ownerNotificationsList"
  );

  const counter = document.getElementById(
    "ownerNotificationsCount"
  );

  if (
    !session ||
    session.role !== "proprietaire" ||
    !client ||
    !list
  ) return;

  list.innerHTML = "<p>Chargement...</p>";

  try {
    const { data, error } = await client
      .from("notifications")
      .select("*")
      .eq("user_id", session.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const notifications = data || [];

    const unread = notifications.filter(
      n => !n.is_read
    ).length;

    if (counter) {
      counter.textContent = unread;
    }

    if (notifications.length === 0) {
      list.innerHTML =
        "<p>Aucune notification pour le moment.</p>";
      return;
    }

    list.innerHTML = notifications.map(n => `
      <article class="my-villa-card">
        <div class="my-villa-body">
          <h3>${safe(n.title)}</h3>
          <p>${safe(n.message)}</p>
          <small>
            ${new Date(n.created_at).toLocaleString("fr-FR")}
          </small>

          ${
            !n.is_read
              ? `<button
                  class="btn outline"
                  data-notification-read="${n.id}">
                  Marquer comme lue
                </button>`
              : "<p>✓ Lue</p>"
          }
        </div>
      </article>
    `).join("");

    list.querySelectorAll("[data-notification-read]")
      .forEach(button => {
        button.addEventListener("click", async () => {
          const { error } = await client
            .from("notifications")
            .update({ is_read: true })
            .eq("id", button.dataset.notificationRead)
            .eq("user_id", session.id);

          if (error) {
            alert(error.message);
            return;
          }

          await loadOwnerNotifications();
        });
      });

  } catch (error) {
    console.error("Erreur notifications :", error);

    list.innerHTML = `
      <p>Impossible de charger les notifications :
      ${safe(error.message)}</p>
    `;
  }
}
