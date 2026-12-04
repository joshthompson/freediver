// ScoopJS's controllers, as they come. Their hitTest compares where two sprites are drawn: rotation,
// scale and whatever carries them included. That's what lets an attached controller, like the diver's
// arm, whose x and y are only where it sits on whatever carries it, catch things
export {
  type Controller,
  type ControllerBaseType,
  type ControllerProps,
  createConnectedController,
  createController,
} from 'scoopjs'
