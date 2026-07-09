package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.entity.ApplicationsEntity;
import com.ciyocloud.itam.enums.ApplicationStatus;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.mapper.ApplicationsMapper;
import com.ciyocloud.itam.util.AssetCodeUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationsServiceImplTest {

    @Mock
    private ApplicationsMapper applicationsMapper;

    @Mock
    private AssetCodeUtils assetCodeUtils;

    private ApplicationsServiceImpl applicationsService;

    @BeforeEach
    void setUp() {
        applicationsService = new ApplicationsServiceImpl(assetCodeUtils);
        ReflectionTestUtils.setField(applicationsService, "baseMapper", applicationsMapper);
    }

    @Test
    void shouldGenerateApplyNoAndSaveApplicationWhenApplyNoIsBlank() {
        // Given
        ApplicationsEntity application = new ApplicationsEntity();
        application.setItemType(AssetType.DEVICE);
        application.setItemId(100L);
        application.setQuantity(1);
        application.setApplicantId(1L);

        when(assetCodeUtils.generateWithFormat("REQ")).thenReturn("REQ-20260707-ABC-0001");
        when(applicationsMapper.insert(any(ApplicationsEntity.class))).thenAnswer(invocation -> {
            ApplicationsEntity entity = invocation.getArgument(0);
            entity.setId(300L);
            return 1;
        });

        // When
        boolean result = applicationsService.save(application);

        // Then
        assertThat(result).isTrue();
        assertThat(application.getApplyNo()).isEqualTo("REQ-20260707-ABC-0001");
        assertThat(application.getStatus()).isEqualTo(ApplicationStatus.PENDING);
    }

    @Test
    void shouldApproveApplication() {
        // Given
        ApplicationsEntity application = new ApplicationsEntity();
        application.setId(300L);
        application.setApplyNo("REQ-20260707-ABC-0001");
        application.setStatus(ApplicationStatus.PENDING);

        when(applicationsMapper.selectById(300L)).thenReturn(application);
        when(applicationsMapper.updateById(any(ApplicationsEntity.class))).thenReturn(1);

        // When
        boolean result = applicationsService.approve(300L, 1L, "approved");

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<ApplicationsEntity> captor = ArgumentCaptor.forClass(ApplicationsEntity.class);
        verify(applicationsMapper).updateById(captor.capture());
        ApplicationsEntity captured = captor.getValue();
        assertThat(captured.getStatus()).isEqualTo(ApplicationStatus.APPROVED);
        assertThat(captured.getApproverId()).isEqualTo(1L);
    }

    @Test
    void shouldRejectApplication() {
        // Given
        ApplicationsEntity application = new ApplicationsEntity();
        application.setId(300L);
        application.setStatus(ApplicationStatus.PENDING);

        when(applicationsMapper.selectById(300L)).thenReturn(application);
        when(applicationsMapper.updateById(any(ApplicationsEntity.class))).thenReturn(1);

        // When
        boolean result = applicationsService.reject(300L, 1L, "rejected");

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<ApplicationsEntity> captor = ArgumentCaptor.forClass(ApplicationsEntity.class);
        verify(applicationsMapper).updateById(captor.capture());
        ApplicationsEntity captured = captor.getValue();
        assertThat(captured.getStatus()).isEqualTo(ApplicationStatus.REJECTED);
        assertThat(captured.getApproverId()).isEqualTo(1L);
    }
}