import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchDistrictWeather } from "@/services/weatherApi";
import { getDistrictWeather, getActivities } from "@/data/weatherData";
import { useCallback } from "react";

const FOUR_HOURS = 4 * 60 * 60 * 1000;

export function useWeather(district: string, overrideLat?: number, overrideLon?: number, locationLabel?: string) {
  const queryClient = useQueryClient();
  const queryKey = ["weather", district, overrideLat, overrideLon];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchDistrictWeather(district, overrideLat, overrideLon, locationLabel),
    staleTime: FOUR_HOURS,
    gcTime: FOUR_HOURS,
    retry: 2,
    placeholderData: () => getDistrictWeather(district),
  });

  const weather = query.data ?? getDistrictWeather(district);
  const activities = getActivities(weather);

  const refetch = useCallback(() => {
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey[0], queryKey[1], queryKey[2], queryKey[3]]);

  return {
    weather,
    activities,
    isLoading: query.isLoading,
    isError: query.isError,
    isRealData: query.isSuccess,
    isFetching: query.isFetching,
    dataUpdatedAt: query.dataUpdatedAt,
    refetch,
  };
}
