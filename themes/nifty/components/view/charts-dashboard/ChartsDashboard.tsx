'use client';

import React, { useMemo } from 'react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../ui-element/Card';
import { useTranslations } from 'next-intl';
import dynamic from "next/dynamic";


// Register AG-Grid modules
const ReactECharts = dynamic(() => import("echarts-for-react"), {
    ssr: false,
});

type ChartPoint = number | string | { value: number; itemStyle: { color: string; borderRadius: [number, number, number, number] } };

interface StackedSeries {
    data: ChartPoint[];
    type: "bar";
    stack: string;
    name: string;
    itemStyle: { color: string };
}

interface StackMeta {
    stackStart: number[];
    stackEnd: number[];
}

const ChartsDashboard: React.FC = () => {
    const t = useTranslations();


    const barOption = useMemo(() => {
        const series: StackedSeries[] = [
            {
                data: [120, 200, 150, 80, 70, 110, 130],
                type: "bar",
                stack: "a",
                name: "a",
                itemStyle: { color: "#3b82f6" },
            },
            {
                data: [10, 46, 64, "-", 0, "-", 0],
                type: "bar",
                stack: "a",
                name: "b",
                itemStyle: { color: "#91b7f3" },
            },
            {
                data: [30, "-", 0, 20, 10, "-", 0],
                type: "bar",
                stack: "a",
                name: "c",
                itemStyle: { color: "#3b82f6" },
            },
            {
                data: [30, "-", 0, 20, 10, "-", 0],
                type: "bar",
                stack: "b",
                name: "d",
                itemStyle: { color: "#91b7f3" },
            },
            {
                data: [10, 20, 150, 0, "-", 50, 10],
                type: "bar",
                stack: "b",
                name: "e",
                itemStyle: { color: "#3b82f6" },
            },
        ];

        const stackInfo: Record<string, StackMeta> = {};

        for (let i = 0; i < series[0].data.length; ++i) {
            for (let j = 0; j < series.length; ++j) {
                const stackName = series[j].stack;
                if (!stackName) continue;

                if (!stackInfo[stackName]) {
                    stackInfo[stackName] = {
                        stackStart: [],
                        stackEnd: [],
                    };
                }

                const info = stackInfo[stackName];
                const data = series[j].data[i];

                if (data && data !== "-") {
                    if (info.stackStart[i] == null) {
                        info.stackStart[i] = j;
                    }
                    info.stackEnd[i] = j;
                }
            }
        }

        for (let i = 0; i < series.length; ++i) {
            const data = series[i].data;
            const info = stackInfo[series[i].stack];

            for (let j = 0; j < data.length; ++j) {
                const isEnd = info?.stackEnd[j] === i;
                const topBorder = isEnd ? 12 : 0;
                const rawPoint = data[j];
                const numericValue =
                    rawPoint === "-"
                        ? 0
                        : typeof rawPoint === "number"
                            ? rawPoint
                            : typeof rawPoint === "string"
                                ? Number(rawPoint) || 0
                                : rawPoint.value;

                data[j] = {
                    value: numericValue,
                    itemStyle: {
                        color: series[i].itemStyle.color,
                        borderRadius: [topBorder, topBorder, 0, 0],
                    },
                };
            }
        }

        return {
            tooltip: { trigger: "axis" },
            legend: {
                textStyle: { color: "#9ca3af" },
            },
            xAxis: {
                type: "category",
                data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                axisLabel: { color: "#9ca3af" },
            },
            yAxis: {
                type: "value",
                axisLabel: { color: "#9ca3af" },
            },
            series,
            grid: { left: 40, right: 20, bottom: 60, top: 60 },
            backgroundColor: "transparent",
        };
    }, []);


    // 📈 Line Chart
    const lineOption = useMemo(
        () => ({
            tooltip: { trigger: "axis" },
            xAxis: {
                type: "category",
                data: ["W1", "W2", "W3", "W4", "W5", "W6"],
                axisLabel: { color: "#9ca3af" },
            },
            yAxis: {
                type: "value",
                axisLabel: { color: "#9ca3af" },
            },
            series: [
                {
                    type: "line",
                    data: [820, 932, 901, 934, 1290, 1330],
                    smooth: true,
                    lineStyle: { color: "#22c55e", width: 3 },
                    areaStyle: { color: "rgba(34,197,94,0.2)" },
                },
            ],
            grid: { left: 40, right: 20, bottom: 40, top: 20 },
            backgroundColor: "transparent",
        }),
        []
    );

    // 🍩 Donut Chart
    const donutOption = useMemo(
        () => ({
            tooltip: { trigger: "item" },
            series: [
                {
                    type: "pie",
                    radius: ["60%", "80%"],
                    data: [
                        { value: 95, name: "Good" },
                        { value: 5, name: "Bad" },
                    ],
                    label: { color: "#fff" },
                },
            ],
            backgroundColor: "transparent",
        }),
        []
    );

    // 🌍 World Population Chart (Single Bar)
    const worldPopulationOption = {
        tooltip: {
            trigger: "axis",
            axisPointer: { type: "shadow" },
        },
        xAxis: {
            type: "value",
            axisLabel: { color: "#9ca3af" },
        },
        yAxis: {
            type: "category",
            data: ["USA", "India"],
            axisLabel: { color: "#9ca3af" },
        },
        series: [
            {
                name: "2012",
                type: "bar",
                data: [10, "-"],
                itemStyle: {
                    color: "#3b82f6",
                    borderRadius: [0, 6, 6, 0],
                },
            },
        ],
        grid: {
            left: 80,
            right: 30,
            top: 30,
            bottom: 30,
        },
        backgroundColor: "transparent",
    };

    return (
        <>
            <PageHeader
                title={t('charts.chartsDashboardTitle')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('charts.chartsDashboardTitle'), active: true }
                ]}
            />

            <Card>
                <div className="card-body">


                    <div className="container-fluid">
                        <div className="row g-4">

                            {/* LEFT SIDE */}
                            <div className="col-12 col-lg-6">

                                {/* KPI Row 1 */}
                                <div className="row g-3 mb-3">
                                    <div className="col-12 col-md-4">
                                        <CardChart title="Call Volume" value="11" color="text-primary" />
                                    </div>
                                    <div className="col-12 col-md-4">
                                        <CardChart title="Completed Calls" value="10" color="text-success" />
                                    </div>
                                    <div className="col-12 col-md-4">
                                        <CardChart title="ASR" value="90.91%" color="text-warning" />
                                    </div>
                                </div>

                                {/* KPI Row 2 */}
                                <div className="row g-3 mb-3">
                                    <div className="col-12 col-md-4">
                                        <CardChart title="Call > 2% Ingress" value="0" color="text-primary" />
                                    </div>
                                    <div className="col-12 col-md-4">
                                        <CardChart title="Average Call Duration" value="77" color="text-success" />
                                    </div>
                                    <div className="col-12 col-md-4">
                                        <CardChart title="Call > 2% Egress" value="0" color="text-warning" />
                                    </div>
                                </div>

                                {/* World Chart Row */}
                                <div className="row g-3 mb-3">
                                    <div className="col-12 col-md-6">
                                        <div className="card shadow-sm">
                                            <div className="card-body">
                                                <ReactECharts option={worldPopulationOption} style={{ height: 130 }} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-12 col-md-6">
                                        <div className="card  shadow-sm">
                                            <div className="card-body">
                                                <ReactECharts option={worldPopulationOption} style={{ height: 130 }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Donut Charts */}
                                <div className="row g-3">
                                    <div className="col-12 col-md-6">
                                        <ChartCard title="Ingress MOS" option={donutOption} />
                                    </div>
                                    <div className="col-12 col-md-6">
                                        <ChartCard title="Egress MOS" option={donutOption} />
                                    </div>
                                </div>

                            </div>

                            {/* RIGHT SIDE */}
                            <div className="col-12 col-lg-6">
                                <div className="mb-4">
                                    <ChartCard title="Daily Trend" option={barOption} height={300} />
                                </div>

                                <div>
                                    <ChartCard title="Weekly Trend" option={lineOption} height={300} />
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </Card>
        </>
    );
};



export default ChartsDashboard;
interface CardChartProps {
    title: string;
    value: string;
    color: string;
}

interface ChartCardProps {
    title: string;
    option: Record<string, unknown>;
    height?: number;
}

const CardChart = ({ title, value, color }: CardChartProps) => (
  <div className="card shadow-sm h-100">
    <div className="card-body">
      <p className="text-muted mb-2">{title}</p>
      <h2 className={`fw-bold ${color}`}>{value}</h2>
    </div>
  </div>
);
const ChartCard = ({ title, option, height = 250 }: ChartCardProps) => (
  <div className="card shadow-sm h-100">
    <div className="card-body">
      <h5 className="card-title mb-3">{title}</h5>
      <ReactECharts option={option} style={{ height }} />
    </div>
  </div>
);
