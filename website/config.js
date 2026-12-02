/* Public values only. Keep this folder linked to the production Vercel project. */
const SITE = {
  version: "3.0.2",
  tvAssetTag: "v2.5.2",
  repo: "greenman9909-cmd/Re-Otaku",
  sizes: { phone: "21.3 MB", tv: "2.2 MB" },
  supabaseUrl: "https://iwagahftjwyfjesoumrx.supabase.co",
  supabaseKey: "sb_publishable_4zIO5zhXIdUzoexboiybqQ_iAexl1kG",
  reviews: true,
  coffee: "",
};

if (typeof window !== "undefined") window.SITE = SITE;
if (typeof module !== "undefined" && module.exports) module.exports = SITE;
