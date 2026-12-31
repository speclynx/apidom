/**
 * Returns the innermost error of an error chain that has a message.
 * @public
 */
const getRootCause = (error: Error): Error =>
  error.cause instanceof Error && error.cause.message !== '' ? getRootCause(error.cause) : error;

export default getRootCause;
