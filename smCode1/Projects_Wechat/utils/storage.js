/**
 * 本地存储工具类 - 浏览历史管理
 * 
 * 微信小程序存储说明：
 * 1. wx.setStorageSync(key, data) - 同步存储数据到本地
 * 2. wx.getStorageSync(key) - 同步从本地获取数据
 * 3. wx.removeStorageSync(key) - 同步删除指定的本地数据
 * 4. wx.clearStorageSync() - 清空所有本地存储数据
 */

// 存储键名常量
const HISTORY_KEY = 'browse_history'  // 浏览历史的存储键名

/**
 * 浏览历史管理类
 * 提供浏览历史的增删改查功能
 */
class BrowseHistoryManager {
  /**
   * 添加浏览历史
   * 当用户查看文章时调用此方法记录浏览历史
   * 
   * @param {Object} article 文章对象，包含title、titleUrl、image等属性
   */
  static addHistory(article) {
    try {
      // 获取现有的浏览历史记录
      let history = this.getHistory()
      
      // 检查是否已存在相同文章（根据titleUrl判断，避免重复记录）
      const existingIndex = history.findIndex(item => item.titleUrl === article.titleUrl)
      if (existingIndex !== -1) {
        // 如果已存在相同文章，先删除旧记录，避免重复
        history.splice(existingIndex, 1)
      }
      
      // 将新记录添加到数组开头（最新的在最前面）
      history.unshift(article)
      
      // 保存到本地存储
      wx.setStorageSync(HISTORY_KEY, history)
      
      console.log('浏览历史已保存:', article.title)
    } catch (error) {
      console.error('保存浏览历史失败:', error)
    }
  }
  
  /**
   * 获取浏览历史
   * @returns {Array} 浏览历史数组
   */
  static getHistory() {
    try {
      return wx.getStorageSync(HISTORY_KEY) || []
    } catch (error) {
      console.error('获取浏览历史失败:', error)
      return []
    }
  }
  
  /**
   * 清空浏览历史
   */
  static clearHistory() {
    try {
      wx.removeStorageSync(HISTORY_KEY)
      console.log('浏览历史已清空')
    } catch (error) {
      console.error('清空浏览历史失败:', error)
    }
  }
  
  /**
   * 删除指定浏览记录
   * @param {string} titleUrl 文章链接
   */
  static removeHistoryItem(titleUrl) {
    try {
      let history = this.getHistory()
      history = history.filter(item => item.titleUrl !== titleUrl)
      wx.setStorageSync(HISTORY_KEY, history)
      console.log('浏览记录已删除:', titleUrl)
    } catch (error) {
      console.error('删除浏览记录失败:', error)
    }
  }
}

// 导出浏览历史管理类
module.exports = {
  BrowseHistoryManager
} 