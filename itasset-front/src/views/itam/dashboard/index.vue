<template>
  <div class="dashboard-container">
    <!-- 概览卡片 -->
    <div class="overview-cards">
      <div class="stat-card primary" v-loading="summaryLoading">
        <div class="card-icon">
          <el-icon :size="32">
            <ele-Goods />
          </el-icon>
        </div>
        <div class="card-content">
          <span class="card-label">资产总数</span>
          <span class="card-value">{{ summary?.totalAssetCount || 0 }}</span>
          <span class="card-trend">
            <el-icon><ele-InfoFilled /></el-icon>
            累计统计
          </span>
        </div>
      </div>

      <div class="stat-card warning" v-loading="summaryLoading">
        <div class="card-icon">
          <el-icon :size="32">
            <ele-Monitor />
          </el-icon>
        </div>
        <div class="card-content">
          <span class="card-label">设备数量</span>
          <span class="card-value">{{ summary?.totalDevices || 0 }}</span>
          <span class="card-trend">硬件设备</span>
        </div>
      </div>

      <div class="stat-card purple" v-loading="summaryLoading">
        <div class="card-icon">
          <el-icon :size="32">
            <ele-Connection />
          </el-icon>
        </div>
        <div class="card-content">
          <span class="card-label">配件</span>
          <span class="card-value">{{ summary?.totalAccessories || 0 }}</span>
          <span class="card-trend">配套配件</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { getSummary, type SummaryData } from '@/api/itam/reports'

  const summaryLoading = ref(false)

  const summary = ref<SummaryData | null>(null)

  // 加载摘要数据
  const loadSummary = async () => {
    summaryLoading.value = true
    try {
      const data = await getSummary()
      summary.value = data
    } catch (error) {
      console.error('加载摘要数据失败:', error)
    } finally {
      summaryLoading.value = false
    }
  }

  onMounted(() => {
    loadSummary()
  })
</script>

<style scoped lang="scss">
  .dashboard-container {
    padding: 24px;
    background: #f0f2f5;
    min-height: 100vh;
  }

  .overview-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
    margin-bottom: 32px;

    .stat-card {
      position: relative;
      display: flex;
      gap: 20px;
      padding: 28px;
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
        box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, currentColor, transparent);
        opacity: 0.6;
      }

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
      }

      .card-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 64px;
        height: 64px;
        border-radius: 12px;
        background: rgba(0, 0, 0, 0.05);

        .el-icon {
          color: currentColor;
        }
      }

      .card-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;

        .card-label {
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
        }

        .card-value {
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 4px;
        }

        .card-trend {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #666;

          &.positive {
            color: #10b981;
          }

          &.negative {
            color: #ef4444;
          }
        }
      }

      &.primary {
        color: #3b82f6;

        .card-icon {
          background: rgba(59, 130, 246, 0.1);
        }
      }

      &.success {
        color: #10b981;

        .card-icon {
          background: rgba(16, 185, 129, 0.1);
        }
      }

      &.warning {
        color: #f59e0b;

        .card-icon {
          background: rgba(245, 158, 11, 0.1);
        }
      }

      &.danger {
        color: #ef4444;

        .card-icon {
          background: rgba(239, 68, 68, 0.1);
        }
      }

      &.info {
        color: #06b6d4;

        .card-icon {
          background: rgba(6, 182, 212, 0.1);
        }
      }

      &.purple {
        color: #8b5cf6;

        .card-icon {
          background: rgba(139, 92, 246, 0.1);
        }
      }

      &.cyan {
        color: #06b6d4;

        .card-icon {
          background: rgba(6, 182, 212, 0.1);
        }
      }

      &.orange {
        color: #f97316;

        .card-icon {
          background: rgba(249, 115, 22, 0.1);
        }
      }

      &.gradient {
        color: #ec4899;

        .card-icon {
          background: rgba(236, 72, 153, 0.1);
        }
      }
    }
  }

  .charts-container {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;

    .chart-card {
      background: #fff;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      transition: box-shadow 0.3s ease;

      &:hover {
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
      }

      &.large {
        grid-column: 1 / -1;
      }

      .chart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;

        .chart-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;

          .el-icon {
            display: flex;
            align-items: center;
            color: #3b82f6;
          }
        }

        .asset-type-select {
          width: 140px;
        }
      }
    }
  }

  @media (max-width: 768px) {
    .charts-container {
      grid-template-columns: 1fr;

      .chart-card.large {
        grid-column: 1;
      }
    }
  }

  // 移动端优化
  @media (max-width: 640px) {
    .dashboard-container {
      padding: 12px;
      background: #f0f2f5;
      min-height: 100vh;
    }

    .overview-cards {
      grid-template-columns: 1fr;
      gap: 12px;
      margin-bottom: 16px;

      .stat-card {
        gap: 12px;
        padding: 16px;

        .card-icon {
          width: 48px;
          height: 48px;

          .el-icon {
            font-size: 24px;
          }
        }

        .card-content {
          .card-label {
            font-size: 12px;
            margin-bottom: 6px;
          }

          .card-value {
            font-size: 20px;
            margin-bottom: 3px;
          }

          .card-trend {
            font-size: 11px;

            .el-icon {
              font-size: 11px;
            }
          }
        }

        &:hover {
          transform: none;
        }
      }
    }

    .charts-container {
      gap: 12px;

      .chart-card {
        padding: 12px;

        .chart-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 16px;

          .chart-title {
            font-size: 15px;

            .el-icon {
              font-size: 18px;
            }
          }

          .asset-type-select {
            width: 100%;
          }

          .el-tag {
            font-size: 11px;
          }
        }
      }
    }
  }

  // 平板优化 (641px - 768px)
  @media (max-width: 768px) and (min-width: 641px) {
    .overview-cards {
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }
  }
</style>
