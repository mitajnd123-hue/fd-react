export type PerformanceBarPoint = {
    label: string;
    score: number;
};

const scoreFormatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export const clampScore = (value: number) => {
    if (!Number.isFinite(value)) {
        return 0;
    }

    return Math.min(10, Math.max(0, value));
};

const SCORE_COLOR_MATRIX: Array<[number, string]> = [
    [0.25, '#DF5353'],
    [0.45, '#FF8C00'],
    [0.65, '#DDDF0D'],
    [1, '#55BF3B'],
];

const getScoreMatrixColor = (score: number) => {
    const normalizedScore = clampScore(score) / 10;

    return SCORE_COLOR_MATRIX.find(([threshold]) => normalizedScore <= threshold)?.[1] ?? '#55BF3B';
};

const buildScoreAxisColorMatrix = (): Array<[number, string]> => {
    // Always show the complete 0-10 color matrix on the gauge ring.
    return [...SCORE_COLOR_MATRIX];
};

export const buildScorePieOption = (title: string, score: number, scoreLabel: string, textColor: string) => {
    const safeScore = clampScore(score);
    const scoreMatrixColor = getScoreMatrixColor(safeScore);
    const axisColorMatrix = buildScoreAxisColorMatrix();

    return {
        title: {
            text: title,
            left: 'center',
            top: 10,
            padding: [0, 0, 10, 0],
            textStyle: {
                fontSize: 14,
                fontWeight: 600,
                color: textColor,
            },
        },
        tooltip: {
            formatter: () => `${scoreLabel}: ${scoreFormatter.format(safeScore)} / 10`,
        },
        series: [
            {
                name: scoreLabel,
                type: 'gauge',
                center: ['50%', '52%'],
                startAngle: 225,
                endAngle: -45,
                min: 0,
                max: 10,
                splitNumber: 10,
                pointer: {
                    show: true,
                    itemStyle: {
                        color: scoreMatrixColor,
                    },
                },
                progress: {
                    show: false,
                    width: 18,
                    itemStyle: {
                        color: scoreMatrixColor,
                    },
                },
                axisLine: {
                    lineStyle: {
                        width: 18,
                        color: axisColorMatrix,
                    },
                },
                axisTick: {
                    show: false,
                },
                splitLine: {
                    length: 15,
                    lineStyle: {
                        width: 2,
                        color: '#999',
                    },
                },
                axisLabel: {
                    distance: 25,
                    color: '#999',
                    fontSize: 20,
                },
                anchor: {
                    show: true,
                    showAbove: true,
                    size: 25,
                    itemStyle: {
                        color: scoreMatrixColor,
                        borderWidth: 0,
                        borderColor: scoreMatrixColor,
                    },
                },
                detail: {
                    valueAnimation: true,
                    offsetCenter: [0, '70%'],
                    formatter: (value: number) => `${scoreFormatter.format(value)} / 10`,
                    color: scoreMatrixColor,
                    fontSize: 16,
                },
                title: {
                    show: false,
                },
                data: [
                    {
                        value: safeScore,
                        name: scoreLabel,
                    },
                ],
                emphasis: {
                    disabled: true,
                },
            },
        ],
    };
};

const THEME_PRIMARY = '#3b82f6';
const THEME_SUCCESS = '#22c55e';
const THEME_AXIS_LABEL = '#9ca3af';
const THEME_GRID_LINE = 'rgba(156,163,175,0.15)';

const LINE_AREA_GRADIENT = {
    type: 'linear' as const,
    x: 0, y: 0, x2: 0, y2: 1,
    colorStops: [
        { offset: 0, color: 'rgba(34,197,94,0.28)' },
        { offset: 1, color: 'rgba(34,197,94,0.02)' },
    ],
};

export const buildBarOption = (points: PerformanceBarPoint[], title: string, scoreLabel: string, isDarkTheme: boolean) => {
    const textColor = isDarkTheme ? '#ffffff' : '#212529';
    const mutedTextColor = isDarkTheme ? '#cbd5e1' : THEME_AXIS_LABEL;

    return {
        backgroundColor: 'transparent',
        title: {
            text: title,
            left: 'center',
            top: 12,
            textStyle: {
                fontSize: 14,
                fontWeight: 600,
                color: textColor,
            },
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross',
                crossStyle: { color: THEME_AXIS_LABEL },
                lineStyle: { type: 'dashed', color: THEME_AXIS_LABEL },
            },
            backgroundColor: isDarkTheme ? '#111827' : '#fff',
            borderColor: isDarkTheme ? 'rgba(148,163,184,0.35)' : '#e9ecef',
            borderWidth: 1,
            padding: [8, 14],
            textStyle: { color: textColor, fontSize: 12 },
            extraCssText: 'box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-radius: 8px;',
            formatter: (params: Array<{ seriesName: string; value: number | null; marker: string }>) => {
                return params
                    .map((p) => {
                        const val = p.value === null || typeof p.value === 'undefined'
                            ? '<em style="color:#9ca3af">Pending</em>'
                            : `<strong>${scoreFormatter.format(p.value)}${p.seriesName.includes('%') ? '%' : ''}</strong>`;
                        return `${p.marker} ${p.seriesName}: ${val}`;
                    })
                    .join('<br/>');
            },
        },
        legend: {
            top: 40,
            itemWidth: 12,
            itemHeight: 12,
            borderRadius: 3,
            textStyle: { color: mutedTextColor, fontSize: 12 },
            data: [
                { name: scoreLabel, icon: 'roundRect' },
                { name: 'Score %', icon: 'circle' },
            ],
        },
        grid: {
            left: 56,
            right: 64,
            top: 88,
            bottom: 70,
            containLabel: false,
        },
        xAxis: [
            {
                type: 'category',
                name: 'Review Month',
                nameLocation: 'middle',
                nameGap: points.length > 6 ? 50 : 38,
                nameTextStyle: {
                    fontSize: 12,
                    fontWeight: 600,
                    color: mutedTextColor,
                },
                boundaryGap: true,
                axisTick: { alignWithLabel: true, lineStyle: { color: THEME_GRID_LINE } },
                axisLine: { lineStyle: { color: THEME_GRID_LINE } },
                axisLabel: {
                    color: mutedTextColor,
                    fontSize: 11,
                    rotate: points.length > 6 ? 25 : 0,
                },
                data: points.map((point) => point.label),
            },
        ],
        yAxis: [
            {
                type: 'value',
                name: 'Score',
                nameTextStyle: { color: mutedTextColor, fontSize: 11, fontWeight: 600 },
                position: 'left',
                alignTicks: true,
                min: 0,
                max: 10,
                splitNumber: 5,
                axisLine: { show: true, lineStyle: { color: THEME_PRIMARY } },
                axisTick: { show: false },
                axisLabel: { formatter: '{value}', color: mutedTextColor, fontSize: 11 },
                splitLine: { lineStyle: { color: THEME_GRID_LINE, type: 'dashed' } },
            },
            {
                type: 'value',
                name: 'Score %',
                nameTextStyle: { color: mutedTextColor, fontSize: 11, fontWeight: 600 },
                position: 'right',
                alignTicks: true,
                min: 0,
                max: 100,
                splitNumber: 5,
                axisLine: { show: true, lineStyle: { color: THEME_SUCCESS } },
                axisTick: { show: false },
                axisLabel: { formatter: '{value}%', color: mutedTextColor, fontSize: 11 },
                splitLine: { show: false },
            },
        ],
        series: [
            {
                name: 'Score %',
                type: 'line',
                yAxisIndex: 1,
                smooth: true,
                symbol: 'circle',
                symbolSize: 7,
                lineStyle: { width: 2.5, color: THEME_SUCCESS },
                itemStyle: {
                    color: '#fff',
                    borderColor: THEME_SUCCESS,
                    borderWidth: 2,
                },
                areaStyle: { color: LINE_AREA_GRADIENT },
                emphasis: {
                    itemStyle: { color: THEME_SUCCESS, borderWidth: 3, borderColor: THEME_SUCCESS },
                },
                data: points.map((point) => parseFloat((point.score * 10).toFixed(2))),
            },
        ],
    };
};