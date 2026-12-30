import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { SiteInfo } from "@sinity/shared";
import { api } from "./api";

// Admin panelidan tahrirlanadigan 고객센터 ma'lumotlari (telefon, ish vaqti, hujjatlar).
export function useSiteInfo() {
  const [info, setInfo] = useState<SiteInfo | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    api
      .get<SiteInfo>("/site-info")
      .then(setInfo)
      .catch(() => setError(true));
  }, []);

  useFocusEffect(load);

  return { info, loading: info === null && !error, error, reload: load };
}
