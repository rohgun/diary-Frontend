// screens/StatsScreen.tsx
import React, { useEffect, useState, useMemo } from "react";
import {
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  ScrollView,
  Dimensions,
  View,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BarChart, LineChart } from "react-native-chart-kit";

const BASE_URL = "https://diary-backend-eyyt.onrender.com";
const screenWidth = Dimensions.get("window").width;

interface StatItem {
  date?: string;
  week?: string;
  month?: string;
  label: string;
  count: number;
  avg_score?: number;
}

interface RiskSummaryItem {
  risk_level: "none" | "low" | "moderate" | "high";
  count: number;
}

type RiskApi = {
  since: string;
  summary: RiskSummaryItem[];
};

// 감정별 색상 & 이모지 매핑 (백엔드 레이블과 맞춤)
const emotionMap: Record<string, { color: string; emoji: string }> = {
  행복: { color: "#FFD166", emoji: "😊" },
  슬픔: { color: "#118AB2", emoji: "😢" },
  분노: { color: "#EF476F", emoji: "😡" },
  불안: { color: "#8338EC", emoji: "😰" },
  중립: { color: "#06D6A0", emoji: "😐" },
  기타: { color: "#9E9E9E", emoji: "❓" },
};

// 밝은 테마용 차트 설정
const chartConfig = {
  backgroundGradientFrom: "#ffffff",
  backgroundGradientTo: "#ffffff",
  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
  barPercentage: 0.6,
  propsForBackgroundLines: {
    strokeDasharray: "",
    stroke: "#e0e0e0",
  },
};

const StatsScreen: React.FC = () => {
  const [weekly, setWeekly] = useState<StatItem[]>([]);
  const [monthly, setMonthly] = useState<StatItem[]>([]);
  const [risk, setRisk] = useState<RiskApi | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("로그인이 필요합니다.");
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      // ✅ 백엔드 스펙에 맞춘 경로 (prefix: /stats)
      const [weeklyRes, monthlyRes, riskRes] = await Promise.all([
        axios.get<{ weekly: StatItem[] }>(`${BASE_URL}/stats/weekly`, { headers }),
        axios.get<{ monthly: StatItem[] }>(`${BASE_URL}/stats/monthly`, { headers }),
        axios.get<RiskApi>(`${BASE_URL}/stats/risk`, { headers }),
      ]);

      setWeekly(weeklyRes.data.weekly ?? []);
      setMonthly(monthlyRes.data.monthly ?? []);
      setRisk(riskRes.data ?? null);
    } catch (error: any) {
      console.error("통계 불러오기 실패:", error?.response?.data || error.message);
      Alert.alert("불러오기 실패", "서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // 📊 BarChart용 데이터 변환 (주/월)
  const transformBarData = (data: StatItem[], key: "week" | "month") => ({
    labels: data.map((d) => d[key] || ""),
    datasets: [
      {
        data: data.map((d) => d.count),
        colors: data.map(
          (d) => () => emotionMap[d.label]?.color || emotionMap["기타"].color
        ),
      },
    ],
  });

  // 📈 LineChart용 데이터 변환 (평균 점수)
  const transformLineData = (data: StatItem[], key: "week" | "month") => {
    const grouped: Record<string, number[]> = {};
    data.forEach((d) => {
      const k = d[key] || "";
      if (!grouped[k]) grouped[k] = [];
      if (typeof d.avg_score === "number") grouped[k].push(d.avg_score);
    });

    const labels = Object.keys(grouped).sort();
    const avgScores = labels.map((label) => {
      const arr = grouped[label];
      return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    });

    return {
      labels,
      datasets: [
        {
          data: avgScores,
          color: () => "#FF6F91",
          strokeWidth: 2,
        },
      ],
    };
  };

  // 🧯 최근 30일 위험도 분포 (BarChart)
  const riskChart = useMemo(() => {
    if (!risk) return null;

    // 백엔드가 none/low/moderate/high로 내려줌 → 보기 좋은 순서로 정렬
    const order = ["high", "moderate", "low", "none"] as const;
    const labelMap: Record<typeof order[number], string> = {
      high: "높음",
      moderate: "중간",
      low: "낮음",
      none: "안정",
    };
    const colorMap: Record<typeof order[number], string> = {
      high: "#FF4D4D",
      moderate: "#FF9640",
      low: "#FFD166",
      none: "#8AE68A",
    };

    const dict: Record<string, number> = {};
    risk.summary.forEach((r) => {
      dict[r.risk_level] = r.count;
    });

    const labels = order.map((k) => labelMap[k]);
    const colors = order.map((k) => colorMap[k]);
    const data = order.map((k) => dict[k] ?? 0);

    return {
      labels,
      datasets: [
        {
          data,
          colors: colors.map((c) => () => c),
        },
      ],
    };
  }, [risk]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ActivityIndicator size="large" color="#FF6F91" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>📊 감정 통계</Text>

        {/* ✅ 주별 */}
        <Text style={styles.sectionTitle}>주별 감정 분포</Text>
        {weekly.length > 0 ? (
          <>
            <BarChart
              data={transformBarData(weekly, "week")}
              width={screenWidth - 32}
              height={220}
              chartConfig={chartConfig}
              fromZero
              withCustomBarColorFromData
              flatColor
              style={styles.chart}
            />
            <EmotionLegend data={weekly} />

            <Text style={styles.sectionTitle}>주별 평균 점수 추세</Text>
            <LineChart
              data={transformLineData(weekly, "week")}
              width={screenWidth - 32}
              height={220}
              chartConfig={chartConfig}
              fromZero
              bezier
              style={styles.chart}
            />
          </>
        ) : (
          <Text style={styles.emptyText}>주별 데이터가 없습니다.</Text>
        )}

        {/* ✅ 월별 */}
        <Text style={styles.sectionTitle}>월별 감정 분포</Text>
        {monthly.length > 0 ? (
          <>
            <BarChart
              data={transformBarData(monthly, "month")}
              width={screenWidth - 32}
              height={220}
              chartConfig={chartConfig}
              fromZero
              withCustomBarColorFromData
              flatColor
              style={styles.chart}
            />
            <EmotionLegend data={monthly} />

            <Text style={styles.sectionTitle}>월별 평균 점수 추세</Text>
            <LineChart
              data={transformLineData(monthly, "month")}
              width={screenWidth - 32}
              height={220}
              chartConfig={chartConfig}
              fromZero
              bezier
              style={styles.chart}
            />
          </>
        ) : (
          <Text style={styles.emptyText}>월별 데이터가 없습니다.</Text>
        )}

        {/* ✅ 최근 30일 위험도 분포 */}
        <Text style={styles.sectionTitle}>최근 30일 위험도 분포</Text>
        {riskChart ? (
          <BarChart
            data={riskChart}
            width={screenWidth - 32}
            height={200}
            chartConfig={chartConfig}
            fromZero
            withCustomBarColorFromData
            flatColor
            style={styles.chart}
          />
        ) : (
          <Text style={styles.emptyText}>위험도 데이터가 없습니다.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default StatsScreen;

// 📌 감정 Legend
const EmotionLegend = ({ data }: { data: StatItem[] }) => (
  <View style={styles.legendContainer}>
    {data.map((item, idx) => {
      const emo = emotionMap[item.label] || emotionMap["기타"];
      return (
        <View key={`${item.label}-${idx}`} style={styles.legendItem}>
          <Text style={styles.legendEmoji}>{emo.emoji}</Text>
          <Text style={styles.legendText}>
            {item.label} : {item.count}회{" "}
            {typeof item.avg_score === "number" ? `(평균 점수 ${item.avg_score})` : ""}
          </Text>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF9FB",
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  title: {
    color: "#FF6F91",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
  },
  sectionTitle: {
    color: "#333",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    color: "#999",
    fontSize: 14,
    textAlign: "center",
    marginVertical: 10,
  },
  chart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  legendContainer: {
    marginTop: 12,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  legendEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  legendText: {
    color: "#444",
    fontSize: 15,
  },
});
