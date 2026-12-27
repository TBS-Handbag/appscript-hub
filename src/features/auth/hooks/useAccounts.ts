import { useQuery } from "@tanstack/react-query";
import { fetchAccounts } from "../api/auth";

export const useAccounts = () => useQuery({ queryKey: ["accounts"], queryFn: fetchAccounts });
