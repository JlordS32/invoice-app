import { useEffect } from "react";

const APP_NAME = "Invoice App";

export const usePageTitle = (title: string | undefined) => {
  useEffect(() => {
    if (title) document.title = `${title} - ${APP_NAME}`;
  }, [title]);
};
