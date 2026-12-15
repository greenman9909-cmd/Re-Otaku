/* Public values only. Keep this folder linked to the production deploy target. */
const SITE = {
  version: "4.2.20",
  tvAssetTag: "v4.2.20",
  repo: "greenman9909-cmd/Re-Otaku",
  sizes: { phone: "20.5 MB", tv: "3.1 MB" },
  supabaseUrl: "https://iwagahftjwyfjesoumrx.supabase.co",
  supabaseKey: "sb_publishable_4zIO5zhXIdUzoexboiybqQ_iAexl1kG",
  reviews: true,
  coffee: "",
};

if (typeof window !== "undefined") window.SITE = SITE;
if (typeof module !== "undefined" && module.exports) module.exports = SITE;
