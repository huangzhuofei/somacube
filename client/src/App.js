import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert, Button, Modal } from 'react-bootstrap';
import './App.css';
import SolutionForm from './components/SolutionForm';
import SolutionsList from './components/SolutionsList';
import axios from 'axios';

function App() {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showRules, setShowRules] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [currentSolution, setCurrentSolution] = useState(null);

  // 获取所有解法
  const fetchSolutions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/solutions');
      setSolutions(response.data);
      setError(null);
    } catch (err) {
      console.error('获取解法失败:', err);
      setError('获取解法数据失败，请刷新页面重试');
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时获取解法
  useEffect(() => {
    fetchSolutions();
  }, []);

  // 添加新解法
  const handleAddSolution = async (formData) => {
    try {
      await axios.post('/api/solutions', formData);
      setSuccessMessage('解法添加成功！');
      setShowForm(false);
      
      // 清除成功消息
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      
      // 刷新解法列表
      fetchSolutions();
      return true;
    } catch (err) {
      if (err.response && err.response.status === 409) {
        const duplicateData = err.response.data;
        // 关闭添加表单模态框，确保错误提示可见
        setShowForm(false);
        setError(`该解法已存在（解法 #${duplicateData.duplicateSolutionNumber}），不能重复添加`);
      } else {
        setError('添加解法失败，请稍后重试');
        console.error('添加解法失败:', err);
      }
      
      // 清除错误消息
      setTimeout(() => {
        setError('');
      }, 5000);
      
      return false;
    }
  };

  // 处理解法删除
  const handleDelete = (id) => {
    setSolutions(solutions.filter(solution => solution.id !== id));
    setSuccessMessage('解法删除成功！');
    setTimeout(() => {
      setSuccessMessage('');
    }, 5000);
  };

  // 打开编辑表单
  const handleEditClick = (solution) => {
    // 处理L型组件坐标中可能包含的方向信息
    let lPosition = solution.l_position;
    let lDirection = 'X'; // 默认X方向
    
    if (lPosition && lPosition.startsWith('000') && lPosition.length === 4) {
      lDirection = lPosition[3]; // 获取方向信息 'X' 或 'Y'
      lPosition = '000'; // 保留纯坐标部分
    }
    
    setCurrentSolution({
      ...solution,
      lPosition: lPosition,
      lDirection: lDirection,
      dColor: solution.d_color || ''
    });
    
    setShowEditForm(true);
  };

  // 处理解法更新
  const handleUpdateSolution = async (formData) => {
    try {
      await axios.put(`/api/solutions/${currentSolution.id}`, formData);
      setSuccessMessage('解法更新成功！');
      setShowEditForm(false);
      
      // 清除成功消息
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      
      // 刷新解法列表
      fetchSolutions();
      return true;
    } catch (err) {
      if (err.response && err.response.status === 409) {
        const duplicateData = err.response.data;
        // 关闭编辑表单模态框，确保错误提示可见
        setShowEditForm(false);
        setError(`修改后的解法与已有解法重复（解法 #${duplicateData.duplicateSolutionNumber}），不能重复添加`);
      } else {
        setError('更新解法失败，请稍后重试');
        console.error('更新解法失败:', err);
      }
      
      // 清除错误消息
      setTimeout(() => {
        setError('');
      }, 5000);
      
      return false;
    }
  };

  return (
    <div className="app">
      <header className="app-header text-center">
        <Container>
          <h1>索马立方体解法记录</h1>
          <div className="action-buttons">
            <Button variant="primary" onClick={() => setShowRules(true)} className="me-2">
              查看规则
            </Button>
            <Button variant="success" onClick={() => setShowForm(true)}>
              添加解法
            </Button>
          </div>
        </Container>
      </header>

      <Container>
        {successMessage && (
          <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}
        
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Row className="solutions-section">
          <Col lg={12}>
            <SolutionsList 
              solutions={solutions} 
              loading={loading} 
              onDelete={handleDelete}
              onEdit={handleEditClick}
            />
          </Col>
        </Row>
      </Container>

      {/* 规则说明模态框 */}
      <Modal show={showRules} onHide={() => setShowRules(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>坐标系与摆放规则说明</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="coordinate-system">
            <h4>坐标系定义</h4>
            <ul>
              <li>原点（0,0,0）位于左前下的点</li>
              <li>X轴向上</li>
              <li>Y轴向右</li>
              <li>Z轴向前</li>
            </ul>
          </div>
          <div className="point-classification">
            <h4>点的分类</h4>
            <ul>
              <li>A类点：8个角点</li>
              <li>B类点：12个边点</li>
              <li>C类点：6个面心点</li>
              <li>D类点：1个中心点</li>
            </ul>
          </div>
          <div className="placement-rules">
            <h4>L型拐点的摆放规则</h4>
            <ul>
              <li>规则1：如果L型拐点的拐点在A类点，将其置于原点（0,0,0），且整体位于XY平面</li>
              <li>规则2：如果L型拐点的拐点位于B类点，将拐点放在（1,0,0），短边放在（2,0,0）</li>
              <li>规则3：如果L型拐点的拐点位于C类点，将拐点放在（1,1,0），短边放在（2,1,0）</li>
            </ul>
          </div>
        </Modal.Body>
      </Modal>

      {/* 添加解法模态框 */}
      <Modal show={showForm} onHide={() => setShowForm(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>添加新解法</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <SolutionForm onSubmit={handleAddSolution} />
        </Modal.Body>
      </Modal>

      {/* 编辑解法模态框 */}
      <Modal show={showEditForm} onHide={() => setShowEditForm(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>编辑解法</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentSolution && (
            <SolutionForm 
              onSubmit={handleUpdateSolution} 
              initialData={{
                lPosition: currentSolution.lPosition,
                tPosition: currentSolution.t_position,
                tProtrusionPosition: currentSolution.t_protrusion_position,
                threeClawPosition: currentSolution.threeclaw_position,
                threeBlockPosition: currentSolution.threeblock_position,
                note: currentSolution.note || '',
                lDirection: currentSolution.lDirection,
                dColor: currentSolution.dColor
              }}
              isEditing={true}
            />
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default App; 