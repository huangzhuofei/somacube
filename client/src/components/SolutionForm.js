import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';
import './SolutionForm.css';

const SolutionForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    lPosition: '',
    tPosition: '',
    threeClawPosition: '',
    threeBlockPosition: '',
    frontImage: null,
    backImage: null
  });
  
  const [previews, setPreviews] = useState({
    frontImage: null,
    backImage: null
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // 检测是否为移动设备
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 验证坐标格式
  const validateCoordinate = (value) => {
    const regex = /^[0-2][0-2][0-2]$/;
    return regex.test(value);
  };

  // 处理输入变化
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // 清除此字段的错误
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: null
      });
    }
  };

  // 处理文件上传
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setFormData({
        ...formData,
        [name]: files[0]
      });

      // 创建预览URL
      const previewUrl = URL.createObjectURL(files[0]);
      setPreviews(prev => ({
        ...prev,
        [name]: previewUrl
      }));
    }
  };

  // 清理预览URL
  useEffect(() => {
    return () => {
      // 组件卸载时清理预览URL
      Object.values(previews).forEach(url => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [previews]);

  // 验证表单
  const validateForm = () => {
    const errors = {};
    const fields = [
      { name: 'lPosition', label: 'L型组件' },
      { name: 'tPosition', label: 'T型组件' },
      { name: 'threeClawPosition', label: '三爪型组件' },
      { name: 'threeBlockPosition', label: '三块型组件' }
    ];
    
    fields.forEach(field => {
      if (!formData[field.name]) {
        errors[field.name] = `${field.label}坐标是必填的`;
      } else if (!validateCoordinate(formData[field.name])) {
        errors[field.name] = '格式错误';
      }
    });
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 提交表单
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    const submitData = new FormData();
    submitData.append('lPosition', formData.lPosition);
    submitData.append('tPosition', formData.tPosition);
    submitData.append('threeClawPosition', formData.threeClawPosition);
    submitData.append('threeBlockPosition', formData.threeBlockPosition);
    
    if (formData.frontImage) {
      submitData.append('frontImage', formData.frontImage);
    }
    
    if (formData.backImage) {
      submitData.append('backImage', formData.backImage);
    }
    
    try {
      const success = await onSubmit(submitData);
      
      if (success) {
        // 重置表单
        setFormData({
          lPosition: '',
          tPosition: '',
          threeClawPosition: '',
          threeBlockPosition: '',
          frontImage: null,
          backImage: null
        });
        
        // 清除预览
        setPreviews({
          frontImage: null,
          backImage: null
        });
        
        // 重置文件输入
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => input.value = '');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // 处理照片选择
  const handlePhotoSelect = (inputId, useCamera = false) => {
    const input = document.getElementById(inputId);
    if (useCamera) {
      input.setAttribute('capture', 'environment');
    } else {
      input.removeAttribute('capture');
    }
    input.click();
  };

  // 渲染图片上传按钮组
  const renderImageButtons = (inputId, label) => (
    <Col xs={12} className="mb-3">
      <Form.Group>
        <Form.Label>{label}</Form.Label>
        <div className="d-flex gap-2 mb-2">
          <Form.Control
            type="file"
            id={inputId}
            name={inputId}
            onChange={handleFileChange}
            accept="image/*"
            disabled={submitting}
            className="d-none"
          />
          <Button 
            variant="outline-primary" 
            onClick={() => handlePhotoSelect(inputId, false)}
            className="image-upload-btn"
          >
            选择照片
          </Button>
          {isMobile && (
            <Button 
              variant="outline-primary"
              onClick={() => handlePhotoSelect(inputId, true)}
              className="image-upload-btn"
            >
              拍照
            </Button>
          )}
        </div>
        {previews[inputId] && (
          <div className="image-preview-container">
            <img 
              src={previews[inputId]} 
              alt={`${label}预览`} 
              className="image-preview"
            />
            <Button
              variant="link"
              className="remove-image-btn"
              onClick={() => {
                URL.revokeObjectURL(previews[inputId]);
                setPreviews(prev => ({ ...prev, [inputId]: null }));
                setFormData(prev => ({ ...prev, [inputId]: null }));
                document.getElementById(inputId).value = '';
              }}
            >
              ×
            </Button>
          </div>
        )}
      </Form.Group>
    </Col>
  );

  return (
    <Form onSubmit={handleSubmit} className="solution-form">
      <Row className="coordinate-inputs">
        <Col xs={6} className="mb-2">
          <Form.Group>
            <Form.Label>L型组件 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="lPosition"
              value={formData.lPosition}
              onChange={handleInputChange}
              placeholder="000"
              isInvalid={!!formErrors.lPosition}
              disabled={submitting}
              maxLength={3}
              className="coordinate-input"
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.lPosition}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        
        <Col xs={6} className="mb-2">
          <Form.Group>
            <Form.Label>T型组件 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="tPosition"
              value={formData.tPosition}
              onChange={handleInputChange}
              placeholder="010"
              isInvalid={!!formErrors.tPosition}
              disabled={submitting}
              maxLength={3}
              className="coordinate-input"
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.tPosition}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        
        <Col xs={6} className="mb-2">
          <Form.Group>
            <Form.Label>三爪型组件 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="threeClawPosition"
              value={formData.threeClawPosition}
              onChange={handleInputChange}
              placeholder="022"
              isInvalid={!!formErrors.threeClawPosition}
              disabled={submitting}
              maxLength={3}
              className="coordinate-input"
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.threeClawPosition}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        
        <Col xs={6} className="mb-2">
          <Form.Group>
            <Form.Label>三块型组件 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="threeBlockPosition"
              value={formData.threeBlockPosition}
              onChange={handleInputChange}
              placeholder="201"
              isInvalid={!!formErrors.threeBlockPosition}
              disabled={submitting}
              maxLength={3}
              className="coordinate-input"
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.threeBlockPosition}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Text className="text-muted mb-3 d-block">
        所有坐标均为3位数字，每位范围0-2
      </Form.Text>

      <Row className="image-inputs">
        {renderImageButtons('frontImage', '正面图片')}
        {renderImageButtons('backImage', '反面图片')}
      </Row>

      <div className="d-grid">
        <Button 
          variant="primary" 
          type="submit" 
          disabled={submitting}
          size="lg"
        >
          {submitting ? '提交中...' : '添加解法'}
        </Button>
      </div>
    </Form>
  );
};

export default SolutionForm; 