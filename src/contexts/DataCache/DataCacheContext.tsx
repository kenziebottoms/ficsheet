import { createContext } from "react";

import type { DataCacheValue } from "./types";

export const DataCacheContext = createContext({} as DataCacheValue)