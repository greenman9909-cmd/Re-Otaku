/* Public values only. Keep this folder linked to the production deploy target. */
const SITE = {
  version: "4.2.8",
  tvAssetTag: "v4.2.6",
  repo: "greenman9909-cmd/Re-Otaku",
  sizes: { phone: "19.4 MB", tv: "2.7 MB" },
  supabaseUrl: "https://iwagahftjwyfjesoumrx.supabase.co",
  supabaseKey: "sb_publishable_4zIO5zhXIdUzoexboiybqQ_iAexl1kG",
  reviews: true,
  coffee: "",
};

if (typeof window !== "undefined") window.SITE = SITE;
if (typeof module !== "undefined" && module.exports) module.exports = SITE;
