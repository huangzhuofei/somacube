import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';
import './SolutionForm.css';

const SolutionForm = ({ onSubmit, initialData = null, isEditing = false }) => {
  const [formData, setFormData] = useState({
    lPosition: initialData?.lPosition || '',
    tPosition: initialData?.tPosition || '',
    tProtrusionPosition: initialData?.tProtrusionPosition || '',
    threeClawPosition: initialData?.threeClawPosition || '',
    threeBlockPosition: initialData?.threeBlockPosition || '',
    lDirection: initialData?.lDirection || 'X', // 默认X方向
    note: initialData?.note || '',
    frontImage: null,
    backImage: null,
    dColor: initialData?.dColor || ''
  });
  
  const [previews, setPreviews] = useState({
    frontImage: null,
    backImage: null
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // 初始化表单数据
  useEffect(() => {
    if (initialData) {
      setFormData({
        lPosition: initialData.lPosition || '',
        tPosition: initialData.tPosition || '',
        tProtrusionPosition: initialData.tProtrusionPosition || '',
        threeClawPosition: initialData.threeClawPosition || '',
        threeBlockPosition: initialData.threeBlockPosition || '',
        lDirection: initialData.lDirection || 'X',
        note: initialData.note || '',
        frontImage: null,
        backImage: null,
        dColor: initialData.dColor || ''
      });
    }
  }, [initialData]);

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
    // 对于L型组件坐标为000的特殊情况
    if (value === formData.lPosition && formData.lPosition === '000') {
      return true;
    }
    // 标准坐标格式验证
    return /^[0-2][0-2][0-2]$/.test(value);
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
      { name: 'lPosition', label: 'L型拐点' },
      { name: 'tPosition', label: 'T型中点' },
      { name: 'tProtrusionPosition', label: 'T型突起' },
      { name: 'threeClawPosition', label: '三爪中点' },
      { name: 'threeBlockPosition', label: '三块拐点' }
    ];
    
    fields.forEach(field => {
      if (!formData[field.name]) {
        errors[field.name] = `${field.label}坐标是必填的`;
      } else if (!validateCoordinate(formData[field.name])) {
        errors[field.name] = '格式错误';
      }
    });
    
    // 特殊验证L型组件在坐标为000时必须指定方向
    if (formData.lPosition === '000' && !formData.lDirection) {
      errors.lDirection = '当L型组件坐标为000时，必须指定长边方向';
    }
    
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
    
    // 对于L型组件，如果坐标是000，则附加方向信息
    if (formData.lPosition === '000') {
      submitData.append('lPosition', formData.lPosition + formData.lDirection);
    } else {
      submitData.append('lPosition', formData.lPosition);
    }
    
    submitData.append('tPosition', formData.tPosition);
    submitData.append('t_protrusion_position', formData.tProtrusionPosition);
    submitData.append('threeClawPosition', formData.threeClawPosition);
    submitData.append('threeBlockPosition', formData.threeBlockPosition);
    submitData.append('note', formData.note || '');
    submitData.append('dColor', formData.dColor || '');
    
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
          tProtrusionPosition: '',
          threeClawPosition: '',
          threeBlockPosition: '',
          lDirection: 'X',
          note: '',
          frontImage: null,
          backImage: null,
          dColor: ''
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
            <Form.Label>L型拐点 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="lPosition"
              value={formData.lPosition}
              onChange={handleInputChange}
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
        
        {/* L型组件方向选择，仅在坐标为000时显示 */}
        {formData.lPosition === '000' && (
          <Col xs={6} className="mb-2">
            <Form.Group>
              <Form.Label>长边方向 <span className="text-danger">*</span></Form.Label>
              <Form.Select
                name="lDirection"
                value={formData.lDirection}
                onChange={handleInputChange}
                isInvalid={!!formErrors.lDirection}
                disabled={submitting}
              >
                <option value="X">X轴</option>
                <option value="Y">Y轴</option>
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {formErrors.lDirection}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        )}
        
        <Col xs={6} className="mb-2">
          <Form.Group>
            <Form.Label>T型中点 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="tPosition"
              value={formData.tPosition}
              onChange={handleInputChange}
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
            <Form.Label>T型突起</Form.Label>
            <Form.Control
              type="text"
              name="tProtrusionPosition"
              value={formData.tProtrusionPosition}
              onChange={handleInputChange}
              isInvalid={!!formErrors.tProtrusionPosition}
              disabled={submitting}
              maxLength={3}
              className="coordinate-input"
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.tProtrusionPosition}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        
        <Col xs={6} className="mb-2">
          <Form.Group>
            <Form.Label>三爪中点 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="threeClawPosition"
              value={formData.threeClawPosition}
              onChange={handleInputChange}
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
            <Form.Label>三块拐点 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="threeBlockPosition"
              value={formData.threeBlockPosition}
              onChange={handleInputChange}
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

      {/* 备注输入 */}
      <Row className="mb-3">
        <Col xs={12}>
          <Form.Group>
            <Form.Label>备注</Form.Label>
            <Form.Control
              as="textarea"
              name="note"
              value={formData.note}
              onChange={handleInputChange}
              disabled={submitting}
              placeholder="可选：添加解法相关备注或说明"
              rows={3}
              className="solution-note"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col xs={12}>
          <Form.Group>
            <Form.Label>D点颜色</Form.Label>
            <Form.Select
              name="dColor"
              value={formData.dColor}
              onChange={handleInputChange}
              disabled={submitting}
            >
              <option value="">（可选）请选择</option>
              <option value="红">红</option>
              <option value="橙">橙</option>
              <option value="黄">黄</option>
              <option value="绿">绿</option>
              <option value="青">青</option>
              <option value="蓝">蓝</option>
              <option value="紫">紫</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Row className="image-inputs">
        {renderImageButtons('frontImage', '正面图片')}
        {renderImageButtons('backImage', '反面图片')}
      </Row>

      <div className="mt-3 d-flex justify-content-end">
        <Button 
          type="submit" 
          variant="primary" 
          disabled={submitting}
        >
          {submitting ? '提交中...' : (isEditing ? '更新解法' : '添加解法')}
        </Button>
      </div>
    </Form>
  );
};

export default SolutionForm; 