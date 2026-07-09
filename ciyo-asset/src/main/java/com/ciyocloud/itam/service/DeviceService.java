package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.mybatis.service.BaseService;
import com.ciyocloud.itam.entity.AllocationsEntity;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.req.DevicePageReq;
import com.ciyocloud.itam.vo.DeviceDetailVO;
import com.ciyocloud.itam.vo.DeviceVO;

import java.io.InputStream;
import java.util.List;
import java.util.Map;

/**
 * 设备管理Service接口
 *
 * @author codeck
 * @since 2025-12-29 20:10:27
 */
public interface DeviceService extends BaseService<DeviceEntity> {

    /**
     * 分页查询设备列表 (VO)
     *
     * @param page 分页参数
     * @param req  查询条件
     * @return 分页结果
     */
    Page<DeviceVO> queryPageVo(Page<DeviceEntity> page, DevicePageReq req);

    /**
     * 查询设备列表 (VO) 不分页
     *
     * @param req 查询条件
     * @return 结果
     */
    List<DeviceVO> queryListVo(DevicePageReq req);

    /**
     * 设备报废
     *
     * @param ids ID列表
     * @return 结果
     */
    Boolean scrap(List<Long> ids);

    /**
     * 恢复报废设备
     *
     * @param ids ID列表
     * @return 结果
     */
    Boolean recover(List<Long> ids);

    /**
     * 批量删除设备
     *
     * @param ids ID列表
     * @return 结果
     */
    boolean removeDevicesByIds(List<Long> ids);


    /**
     * 获取设备汇总统计数据
     *
     * @return 统计结果
     */
    Map<String, Object> getSummaryStats();

    /**
     * 导入设备
     *
     * @param progressKey SSE进度key
     * @param inputStream 文件流
     * @param userId      操作用户ID
     */
    void importDevices(String progressKey, InputStream inputStream, Long userId);

    /**
     * 设备分配
     *
     * @param allocation 分配记录
     * @return 结果
     */
    boolean allocate(AllocationsEntity allocation);

    /**
     * 设备归还
     *
     * @param id 分配记录ID
     * @return 结果
     */
    boolean deallocate(Long id);

    /**
     * 获取设备详情（包含关联资产）
     *
     * @param id 设备ID
     * @return 设备详情
     */
    DeviceDetailVO getDeviceDetail(Long id);

    /**
     * 根据设备编号查询设备
     *
     * @param deviceNo 设备编号
     * @return 设备实体
     */
    DeviceEntity getByDeviceNo(String deviceNo);

    /**
     * 统计设备总数
     *
     * @return 设备总数
     */
    Long countDevices();

}

