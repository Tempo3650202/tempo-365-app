import { useQuery } from "@tanstack/react-query";
import { fetchStormData, type StormData } from "@/services/stormApi";

const FOUR_HOURS = 4 * 60 * 60 * 1000;

export function useStormData() {
  const query = useQuery<StormData>({
    queryKey: ["storm-monitoring"],
    queryFn: fetchStormData,
    staleTime: FOUR_HOURS,
    gcTime: FOUR_HOURS,
    retry: 2,
    placeholderData: { systems: [], lastUpdated: new Date().toISOString(), hasActiveStorms: false },
  });

  return {
    data: query.data ?? { systems: [], lastUpdated: new Date().toISOString(), hasActiveStorms: false },
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    dataUpdatedAt: query.dataUpdatedAt,
    refetch: query.refetch,
  };
}
